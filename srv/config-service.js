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

    // List available destinations.
    // Local mode  → reads srv/local-destinations.json (no credentials stored here).
    // BTP mode    → queries Destination Service; only destinations with custom
    //               property spendLensDest=true are returned.
    // Also populates destinationsCache so the /backend-proxy route can resolve aliases.
    this.on('ListDestinations', async req => {
      const fs   = require('fs');
      const path = require('path');
      const destinationsCache = require('./destinations-cache');
      const byName = new Map();

      if (!process.env.VCAP_SERVICES) {
        // ── Local mode ──────────────────────────────────────────────────────
        try {
          const raw  = fs.readFileSync(path.join(__dirname, 'local-destinations.json'), 'utf8');
          const list = JSON.parse(raw);
          list.forEach(d => d.name && byName.set(d.name, {
            name: d.name, url: d.url || '', authentication: d.authentication || '', proxyType: d.proxyType || '',
          }));
          destinationsCache.populate(list); // keep proxy cache in sync
        } catch { /* file missing — no-op */ }
        return [...byName.values()];
      }

      // ── BTP mode ───────────────────────────────────────────────────────────
      try {
        const { getAllDestinationsFromDestinationService } = require('@sap-cloud-sdk/connectivity');
        const jwt   = this._extractJwt(req);
        const dests = jwt
          ? await getAllDestinationsFromDestinationService({ jwt })
          : await getAllDestinationsFromDestinationService();

        const filtered = dests.filter(d =>
          String(d.originalProperties?.spendLensDest || '').toLowerCase() === 'true'
        );
        filtered.forEach(d => byName.set(d.name, {
          name:           d.name,
          url:            d.url || '',
          authentication: d.authentication || d.originalProperties?.Authentication || '',
          proxyType:      d.proxyType      || d.originalProperties?.ProxyType      || '',
        }));
        destinationsCache.populate([...byName.values()]); // keep proxy cache in sync
      } catch (e) {
        cds.log('config-service').warn('Destination Service unavailable:', e.message);
      }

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

  /** Path to the local destinations file used in dev mode. */
  _localDestPath() {
    return require('path').join(__dirname, 'local-destinations.json');
  }

  /** Extract Bearer JWT from the incoming CAP request (for PP-aware destination lookup). */
  _extractJwt(req) {
    const auth = req?.http?.req?.headers?.authorization || req?._.req?.headers?.authorization || '';
    const m    = auth.match(/^Bearer\s+(.+)$/i);
    return m ? m[1] : undefined;
  }

  async _readLocalDestinations() {
    const fs = require('fs');
    try {
      const content = fs.existsSync(this._localDestPath())
        ? fs.readFileSync(this._localDestPath(), 'utf8')
        : '[]';
      return { content };
    } catch (e) {
      return { content: '[]' };
    }
  }

  async _writeLocalDestinations(req) {
    const fs = require('fs');
    const { content } = req.data;
    try {
      const parsed = JSON.parse(content);
      if (!Array.isArray(parsed)) throw new Error('Expected a JSON array of destination objects.');
      fs.writeFileSync(this._localDestPath(), content, 'utf8');
      await audit.log({
        actor: req.user?.id || 'unknown', entityType: 'Config', entityKey: 'local-destinations',
        action: 'UPDATE', description: 'Updated srv/local-destinations.json via Settings UI',
      });
      return { success: true, message: 'srv/local-destinations.json saved. Restart the dev server for changes to take effect.' };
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
