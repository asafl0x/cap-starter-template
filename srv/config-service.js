'use strict';
const cds  = require('@sap/cds');
const http = require('node:http');
const https = require('node:https');

const DEFAULT_CONFIG = {
  configKey:       'main',
  destinationName: 'S4D_PP',
  odataPath:       '/sap/opu/odata4/sap/api_purchaseorder_2/srvd_a2x/sap/purchaseorder/0001',
  authMode:        'basic',
  lastTestStatus:  'untested',
};

module.exports = class ConfigService extends cds.ApplicationService {

  async init() {
    // Ensure the singleton row exists on startup
    cds.once('served', () => this._ensureDefaultConfig());

    this.on('TestConnection', req => this._testConnection(req));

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
    const { destinationName, directUrl, authMode, serviceUsername, servicePassword } = req.data;
    const start = Date.now();

    // Determine base URL to probe
    let baseUrl = directUrl?.trim();

    // If no direct URL, try to resolve from default-env / BTP destination
    if (!baseUrl) {
      try {
        const svc = await cds.connect.to('API_PURCHASEORDER_2');
        baseUrl = svc.options?.credentials?.url || svc.options?.url;
      } catch {
        // Fall through — will error below
      }
    }

    if (!baseUrl) {
      return {
        status:     'error',
        message:    'No URL available. Set a Direct URL or configure the S4D_PP destination.',
        durationMs: Date.now() - start,
        systemInfo: '',
      };
    }

    const metaPath = '/sap/opu/odata4/sap/api_purchaseorder_2/srvd_a2x/sap/purchaseorder/0001/$metadata';
    const fullUrl  = `${baseUrl.replace(/\/$/, '')}${metaPath}`;

    try {
      const { status, body, durationMs } = await this._httpGet(fullUrl, {
        authMode, serviceUsername, servicePassword,
      });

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
};
