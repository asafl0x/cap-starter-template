// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
'use strict';
const cds  = require('@sap/cds');
const { executeHttpRequest } = require('@sap-cloud-sdk/http-client');
const audit = require('./audit');


const DEFAULT_CONFIG = {
  configKey:       'main',
  destinationName: 'S4D_LOCAL',
  odataPath:       '/sap/opu/odata4/sap/api_purchaseorder_2/srvd_a2x/sap/purchaseorder/0001',
  lastTestStatus:  'untested',
  enableDeepLinks: false,
  deepLinkType:    'sapgui',
  destinationMode: 'auto',
};

module.exports = class ConfigService extends cds.ApplicationService {

  async init() {
    // Ensure the singleton row exists on startup
    cds.once('served', () => this._ensureDefaultConfig());

    this.on('TestConnection',         req => this._testConnection(req));
    this.on('TestBtpAvailability',    req => this._testBtpAvailability(req));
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

    // List available destinations — delegates to shared resolver.
    // Also populates destinationsCache so the /backend-proxy route can resolve aliases.
    this.on('ListDestinations', async req => {
      const { resolveDestinations } = require('./destinations-resolver');
      const destinationsCache       = require('./destinations-cache');
      try {
        const savedConfig = await SELECT.one.from(cds.db.entities.AppConfig).where({ configKey: 'main' });
        const mode = savedConfig?.destinationMode || 'auto';
        const dests = await resolveDestinations(this._extractJwt(req), mode);
        destinationsCache.populate(dests);
        return dests.map(({ name, url, authentication, proxyType, source }) =>
          ({ name, url, authentication, proxyType, source }));
      } catch (e) {
        cds.log('config-service').warn('ListDestinations failed:', e.message);
        return [];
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
      destinationName = savedConfig?.destinationName || '',
      odataPath       = savedConfig?.odataPath       || DEFAULT_CONFIG.odataPath,
    } = req.data || {};
    const start = Date.now();

    const normalizedPath = this._normalizeServicePath(odataPath);

    if (!destinationName?.trim()) {
      return { status: 'error', message: 'No destination configured.', durationMs: 0, systemInfo: '' };
    }

    const actor = req.user?.id || 'unknown';
    try {
      // Step 1: metadata reachability
      const meta = await this._destinationGet(destinationName.trim(), `${normalizedPath}/$metadata`);
      if (meta.status !== 200) {
        const msg = `HTTP ${meta.status} — check destination and OData service path`;
        await this._persistTestResult('error', msg, Date.now() - start);
        await audit.log({ actor, entityType: 'Config', entityKey: 'main', action: 'TEST_CONNECTION', description: `Failed: ${msg}` });
        return { status: 'error', message: msg, durationMs: Date.now() - start, systemInfo: '' };
      }

      // Step 2: confirm PurchaseOrder entity set is active
      const entity = await this._destinationGet(destinationName.trim(), `${normalizedPath}/PurchaseOrder?$top=1&$select=PurchaseOrder`);
      const durationMs = Date.now() - start;

      if (entity.status === 200) {
        const msg = 'Connection successful — PurchaseOrder API accessible';
        await this._persistTestResult('ok', msg, durationMs);
        await audit.log({ actor, entityType: 'Config', entityKey: 'main', action: 'TEST_CONNECTION', description: `Succeeded (${durationMs} ms)` });
        return { status: 'ok', message: msg, durationMs, systemInfo: 'Metadata OK' };
      }

      const msg = `Metadata OK but PurchaseOrder entity returned HTTP ${entity.status} — check the OData service path or API activation`;
      await this._persistTestResult('error', msg, durationMs);
      await audit.log({ actor, entityType: 'Config', entityKey: 'main', action: 'TEST_CONNECTION', description: `Partial failure: ${msg}` });
      return { status: 'error', message: msg, durationMs, systemInfo: 'Metadata OK' };

    } catch (err) {
      const msg = err.message || 'Connection failed';
      await this._persistTestResult('error', msg, Date.now() - start);
      await audit.log({ actor, entityType: 'Config', entityKey: 'main', action: 'TEST_CONNECTION', description: `Error: ${msg}` });
      return { status: 'error', message: msg, durationMs: Date.now() - start, systemInfo: '' };
    }
  }

  async _testBtpAvailability() {
    try {
      const { getAllDestinationsFromDestinationService } = require('@sap-cloud-sdk/connectivity');
      await getAllDestinationsFromDestinationService();
      return { available: true, message: 'BTP Destination Service is reachable.' };
    } catch (e) {
      return { available: false, message: e.message || 'BTP Destination Service not available.' };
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

  _normalizeServicePath(path) {
    const raw = (path || '').trim() || DEFAULT_CONFIG.odataPath;
    const withLeadingSlash = raw.startsWith('/') ? raw : `/${raw}`;
    return withLeadingSlash.replace(/\/$/, '');
  }

  /** Path to default-env.json (project root) — single source of truth for local dev destinations + credentials. */
  _defaultEnvPath() {
    return require('path').join(__dirname, '..', 'default-env.json');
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
      const p = this._defaultEnvPath();
      const raw = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '{"destinations":[],"VCAP_SERVICES":{}}';
      const parsed = JSON.parse(raw);
      // Return only the destinations array — callers edit this, VCAP_SERVICES is preserved on write
      return { content: JSON.stringify(parsed.destinations || [], null, 2) };
    } catch { return { content: '[]' }; }
  }

  async _writeLocalDestinations(req) {
    const fs = require('fs');
    const { content } = req.data;
    try {
      const newDests = JSON.parse(content);
      if (!Array.isArray(newDests)) throw new Error('Expected a JSON array of destination objects.');
      const p = this._defaultEnvPath();
      const existing = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : { VCAP_SERVICES: {} };
      fs.writeFileSync(p, JSON.stringify({ ...existing, destinations: newDests }, null, 2), 'utf8');
      await audit.log({
        actor: req.user?.id || 'unknown', entityType: 'Config', entityKey: 'default-env',
        action: 'UPDATE', description: 'Updated default-env.json destinations via Settings UI',
      });
      return { success: true, message: 'default-env.json saved. Restart the dev server for changes to take effect.' };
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
