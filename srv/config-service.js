'use strict';
const cds  = require('@sap/cds');
const http = require('node:http');
const https = require('node:https');
const { executeHttpRequest } = require('@sap-cloud-sdk/http-client');

const DEFAULT_CONFIG = {
  configKey:       'main',
  destinationName: 'S4D_PP',
  odataPath:       '/sap/opu/odata4/sap/api_purchaseorder_2/srvd_a2x/sap/purchaseorder/0001',
  authMode:        'basic',
  lastTestStatus:  'untested',
  enableDeepLinks: false,
  deepLinkType:    'sapgui',
};

module.exports = class ConfigService extends cds.ApplicationService {

  async init() {
    // Ensure the singleton row exists on startup
    cds.once('served', () => this._ensureDefaultConfig());

    this.on('TestConnection', req => this._testConnection(req));

    // List all available destinations
    this.on('ListDestinations', async req => {
      const fs = require('fs');
      const path = require('path');
      const envPath = path.resolve(process.cwd(), 'default-env.json');
      let destinations = [];
      // Prefer local file if present
      if (fs.existsSync(envPath)) {
        try {
          const env = JSON.parse(fs.readFileSync(envPath, 'utf8'));
          destinations = (env.destinations || []).map(d => ({
            name: d.name,
            url: d.url,
            authentication: d.authentication,
            proxyType: d.proxyType
          }));
        } catch (e) {
          req.warn('Failed to parse default-env.json');
        }
      } else {
        // Try BTP Destination Service — only return destinations tagged spendLensDest=true
        try {
          const { getAllDestinationsFromDestinationService } = require('@sap-cloud-sdk/connectivity');
          const dests = await getAllDestinationsFromDestinationService();
          const tagged = dests.filter(d => d.originalProperties?.spendLensDest === 'true');
          const source = tagged.length > 0 ? tagged : dests;
          destinations = source.map(d => ({
            name: d.name,
            url:  d.url,
            authentication: d.authentication,
            proxyType: d.proxyType
          }));
        } catch (e) {
          req.warn('Failed to fetch destinations from BTP Destination Service: ' + e.message);
        }
      }
      return destinations;
    });

    // Before returning Config, mask the stored password
    this.after('READ', 'Config', rows => {
      for (const r of [rows].flat()) {
        if (r.servicePassword) r.servicePassword = '••••••••';
      }
    });

    await super.init();
  }

  async _ensureDefaultConfig() {
    const { AppConfig } = cds.db.entities;
    const existing = await SELECT.one.from(AppConfig).where({ configKey: 'main' });
    if (!existing) {
      await INSERT.into(AppConfig).entries(DEFAULT_CONFIG);
      cds.log('config-service').info('Default config row created');
    }
  }

  async _testConnection(req) {
    const savedConfig = await SELECT.one.from(cds.db.entities.AppConfig).where({ configKey: 'main' });
    const {
      destinationName = savedConfig?.destinationName || 'S4D',
      directUrl = savedConfig?.directUrl || '',
      odataPath = savedConfig?.odataPath || DEFAULT_CONFIG.odataPath,
      authMode = savedConfig?.authMode || 'basic',
      serviceUsername = savedConfig?.serviceUsername || '',
      servicePassword = savedConfig?.servicePassword || '',
    } = req.data || {};
    const start = Date.now();

    const normalizedPath = this._normalizeServicePath(odataPath);

    try {
      let result;
      if (directUrl?.trim()) {
        const fullUrl = `${directUrl.trim().replace(/\/$/, '')}${normalizedPath}/$metadata`;
        result = await this._httpGet(fullUrl, { authMode, serviceUsername, servicePassword });
      } else if (destinationName?.trim()) {
        result = await this._destinationGet(destinationName.trim(), `${normalizedPath}/$metadata`);
      } else {
        return {
          status:     'error',
          message:    'No destination or direct URL configured.',
          durationMs: Date.now() - start,
          systemInfo: '',
        };
      }

      const { status, body, durationMs } = result;

      if (status === 200) {
        // Extract S/4HANA version hint from XML if present
        const versionMatch = body.match(/Schema Namespace="([^"]+)"/);
        const systemInfo   = versionMatch ? `OData namespace: ${versionMatch[1]}` : 'Metadata OK';

        // Persist test result
        await this._persistTestResult('ok', `HTTP 200 — connection successful`, Date.now() - start);

        return { status: 'ok', message: 'Connection successful', durationMs, systemInfo };
      }

      const msg = `HTTP ${status} — check destination config and user authorizations`;
      await this._persistTestResult('error', msg, Date.now() - start);
      return { status: 'error', message: msg, durationMs: Date.now() - start, systemInfo: '' };

    } catch (err) {
      const msg = err.message || 'Connection failed';
      await this._persistTestResult('error', msg, Date.now() - start);
      return { status: 'error', message: msg, durationMs: Date.now() - start, systemInfo: '' };
    }
  }

  async _persistTestResult(status, message, durationMs) {
    const { AppConfig } = cds.db.entities;
    await UPDATE(AppConfig, 'main').with({
      lastTestStatus:     status,
      lastTestMessage:    message,
      lastTestDurationMs: durationMs,
      lastTestedAt:       new Date().toISOString(),
    });
  }

  /** Simple HTTP/HTTPS GET with optional Basic auth. */
  _httpGet(url, { authMode, serviceUsername, servicePassword } = {}) {
    return new Promise((resolve, reject) => {
      const parsed   = new URL(url);
      const lib      = parsed.protocol === 'https:' ? https : http;
      const headers  = { Accept: 'application/xml,application/json' };

      if (authMode === 'service' && serviceUsername) {
        headers['Authorization'] = 'Basic ' +
          Buffer.from(`${serviceUsername}:${servicePassword || ''}`).toString('base64');
      }

      const t0 = Date.now();
      const reqOpts = {
        hostname: parsed.hostname,
        port:     parsed.port || (parsed.protocol === 'https:' ? 443 : 80),
        path:     parsed.pathname + parsed.search,
        method:   'GET',
        headers,
        timeout:  10000,
      };

      const req = lib.request(reqOpts, res => {
        let body = '';
        res.on('data', chunk => { body += chunk; });
        res.on('end',  () => resolve({ status: res.statusCode, body, durationMs: Date.now() - t0 }));
      });

      req.on('timeout', () => { req.destroy(); reject(new Error('Connection timed out (10 s)')); });
      req.on('error',   err => reject(err));
      req.end();
    });
  }

  _normalizeServicePath(path) {
    const raw = (path || DEFAULT_CONFIG.odataPath).trim();
    const withLeadingSlash = raw.startsWith('/') ? raw : `/${raw}`;
    return withLeadingSlash.replace(/\/$/, '');
  }

  async _destinationGet(destinationName, servicePath) {
    const t0 = Date.now();
    const response = await executeHttpRequest(
      { destinationName },
      {
        method: 'GET',
        url: servicePath,
        headers: { Accept: 'application/xml,application/json' },
      }
    );

    return {
      status: response.status,
      body: typeof response.data === 'string' ? response.data : JSON.stringify(response.data || {}),
      durationMs: Date.now() - t0,
    };
  }
};
