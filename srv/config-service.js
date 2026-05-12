'use strict';
const cds    = require('@sap/cds');
const http   = require('node:http');
const https  = require('node:https');
const { executeHttpRequest } = require('@sap-cloud-sdk/http-client');
const audit  = require('./audit');

const DEFAULT_CONFIG = {
  configKey:       'main',
  destinationName: 'S4D_PP',
  odataPath:       '/sap/opu/odata4/sap/api_purchaseorder_2/srvd_a2x/sap/purchaseorder/0001',
  lastTestStatus:  'untested',
  enableDeepLinks: false,
  deepLinkType:    'sapgui',
};

module.exports = class ConfigService extends cds.ApplicationService {

  async init() {
    // Ensure the singleton row exists on startup
    cds.once('served', () => this._ensureDefaultConfig());

    this.on('TestConnection',         req => this._testConnection(req));
    this.on('ReadLocalDestinations',  req => this._readLocalDestinations(req));
    this.on('WriteLocalDestinations', req => this._writeLocalDestinations(req));

    // Audit Config writes (PUT/PATCH from Settings UI)
    this.before('UPDATE', 'Config', async req => {
      const { AppConfig } = cds.db.entities;
      req._configBefore = await SELECT.one.from(AppConfig).where({ configKey: 'main' });
    });
    this.after('UPDATE', 'Config', async (_, req) => {
      const changes = audit.diff(req._configBefore, req.data);
      if (!changes) return;
      await audit.log({
        actor:      req.user?.id || 'unknown',
        entityType: 'Config',
        entityKey:  'main',
        action:     'UPDATE',
        description: 'Connection settings updated',
        changes,
      });
    });

    // List all available destinations
    this.on('ListDestinations', async req => {
      const fs = require('fs');
      const path = require('path');
      const envPath = path.resolve(process.cwd(), 'default-env.json');
      const byName = new Map();

      // 1. Read from local default-env.json if present
      if (fs.existsSync(envPath)) {
        try {
          const env = JSON.parse(fs.readFileSync(envPath, 'utf8'));
          (env.destinations || []).forEach(d => {
            if (d.name) byName.set(d.name, { name: d.name, url: d.url, authentication: d.authentication, proxyType: d.proxyType, source: 'local' });
          });
        } catch (e) {
          req.warn('Failed to parse default-env.json');
        }
      }

      // 2. Try BTP Destination Service (all destinations, no tag filter)
      try {
        const { getAllDestinationsFromDestinationService } = require('@sap-cloud-sdk/connectivity');
        const dests = await getAllDestinationsFromDestinationService();
        dests.forEach(d => {
          if (d.name && !byName.has(d.name)) {
            byName.set(d.name, { name: d.name, url: d.url, authentication: d.authentication, proxyType: d.proxyType, source: 'btp' });
          }
        });
      } catch { /* BTP SDK not bound — silent in local dev */ }

      return [...byName.values()];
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
      destinationName = savedConfig?.destinationName || 'S4D_PP',
      directUrl = savedConfig?.directUrl || '',
      odataPath = savedConfig?.odataPath || DEFAULT_CONFIG.odataPath,
      username,
      password,
    } = req.data || {};
    const start = Date.now();

    const normalizedPath = this._normalizeServicePath(odataPath);

    try {
      let result;
      if (directUrl?.trim()) {
        const fullUrl = `${directUrl.trim().replace(/\/$/, '')}${normalizedPath}/$metadata`;
        result = await this._httpGet(fullUrl, username, password);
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

        await this._persistTestResult('ok', `HTTP 200 — connection successful`, Date.now() - start);
        await audit.log({ actor: req.user?.id || 'unknown', entityType: 'Config', entityKey: 'main',
          action: 'TEST_CONNECTION', description: `Connection test succeeded (${durationMs} ms) — ${systemInfo}` });

        return { status: 'ok', message: 'Connection successful', durationMs, systemInfo };
      }

      const msg = `HTTP ${status} — check destination config and user authorizations`;
      await this._persistTestResult('error', msg, Date.now() - start);
      await audit.log({ actor: req.user?.id || 'unknown', entityType: 'Config', entityKey: 'main',
        action: 'TEST_CONNECTION', description: `Connection test failed: ${msg}` });
      return { status: 'error', message: msg, durationMs: Date.now() - start, systemInfo: '' };

    } catch (err) {
      const msg = err.message || 'Connection failed';
      await this._persistTestResult('error', msg, Date.now() - start);
      await audit.log({ actor: req.user?.id || 'unknown', entityType: 'Config', entityKey: 'main',
        action: 'TEST_CONNECTION', description: `Connection test error: ${msg}` });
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

  /** Simple HTTP/HTTPS GET for direct-URL connection tests (local dev only). */
  _httpGet(url, username, password) {
    return new Promise((resolve, reject) => {
      const parsed  = new URL(url);
      const lib     = parsed.protocol === 'https:' ? https : http;
      const headers = { Accept: 'application/xml,application/json' };
      if (username && password) {
        headers['Authorization'] = 'Basic ' + Buffer.from(`${username}:${password}`).toString('base64');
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
    const raw = (path || '').trim() || DEFAULT_CONFIG.odataPath;
    const withLeadingSlash = raw.startsWith('/') ? raw : `/${raw}`;
    return withLeadingSlash.replace(/\/$/, '');
  }

  _localEnvPath() {
    const path = require('path');
    return path.resolve(process.cwd(), 'default-env.json');
  }

  async _readLocalDestinations() {
    const fs = require('fs');
    const filePath = this._localEnvPath();
    try {
      const content = fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf8') : '{\n  "destinations": []\n}';
      return { content };
    } catch (e) {
      return { content: `{"error": "${e.message}"}` };
    }
  }

  async _writeLocalDestinations(req) {
    const fs = require('fs');
    const { content } = req.data;
    const filePath = this._localEnvPath();
    try {
      JSON.parse(content); // validate JSON
      fs.writeFileSync(filePath, content, 'utf8');
      await audit.log({
        actor: req.user?.id || 'unknown', entityType: 'Config', entityKey: 'local-env',
        action: 'UPDATE', description: 'Updated default-env.json via Settings UI',
      });
      return { success: true, message: 'default-env.json saved. Restart the dev server for destination changes to take effect.' };
    } catch (e) {
      return { success: false, message: e.message };
    }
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
