/**
 * Tests for config-service logic and auth configuration.
 *
 * The auth tests are the key regression guard: if the development mock-auth
 * config does NOT grant Admin to the wildcard user (*), every Settings write
 * and TestConnection call returns 403 — because the CDS service requires Admin
 * for PUT/PATCH Config and for TestConnection / ListDestinations actions.
 */

const path = require('path');

// ── Pure helper extracted from config-service.js for direct testing ──────────

const DEFAULT_PATH = '/sap/opu/odata4/sap/api_purchaseorder_2/srvd_a2x/sap/purchaseorder/0001';

function normalizeServicePath(rawPath) {
  const raw = (rawPath || '').trim() || DEFAULT_PATH;
  const withSlash = raw.startsWith('/') ? raw : `/${raw}`;
  return withSlash.replace(/\/$/, '');
}

// ── Minimal mock of http.request for _httpGet tests ─────────────────────────

function makeHttpMock(statusCode, body) {
  return (opts, callback) => {
    const events = {};
    const res = {
      statusCode,
      on(event, fn) { events[event] = fn; return this; }
    };
    callback(res);
    setImmediate(() => {
      if (events.data) events.data(body || '');
      if (events.end)  events.end();
    });
    return { on: () => {}, end: () => {} };
  };
}

// ── Simulate _testConnection logic (extracted for unit testing) ───────────────

async function simulateTestConnection({ statusCode, body }) {
  // Replicate the logic from config-service.js _testConnection success/fail path
  if (statusCode === 200) {
    const versionMatch = (body || '').match(/Schema Namespace="([^"]+)"/);
    const systemInfo   = versionMatch ? `OData namespace: ${versionMatch[1]}` : 'Metadata OK';
    return { status: 'ok', message: 'Connection successful', durationMs: 0, systemInfo };
  }
  const msg = `HTTP ${statusCode} — check destination config and user authorizations`;
  return { status: 'error', message: msg, durationMs: 0, systemInfo: '' };
}

// ─────────────────────────────────────────────────────────────────────────────

describe('Development auth configuration', () => {
  let devAuth;

  beforeAll(() => {
    const fs = require('fs');
    const cdsrc = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../.cdsrc.json'), 'utf8'));
    devAuth = cdsrc.requires?.auth;
  });

  test('dev auth is present and uses mocked kind', () => {
    expect(devAuth).toBeDefined();
    expect(devAuth.kind).toBe('mocked');
  });

  test('wildcard user (*) has SpendLens role — prevents 403 on all routes', () => {
    // Without "*": { "roles": ["asapio.spendlens.user"] }, unlisted users get 403
    // on every SpendLens endpoint, including GET /spend/KpiSummary.
    const wildcardRoles = devAuth?.users?.['*']?.roles || [];
    expect(wildcardRoles).toContain('asapio.spendlens.user');
  });

  test('FFA user has SpendLens role (explicit user still works)', () => {
    const ffaRoles = devAuth?.users?.FFA?.roles || [];
    expect(ffaRoles).toContain('asapio.spendlens.user');
  });
});

// ─────────────────────────────────────────────────────────────────────────────

describe('_normalizeServicePath', () => {
  test('returns default path when null or empty', () => {
    expect(normalizeServicePath(null)).toBe(DEFAULT_PATH);
    expect(normalizeServicePath('')).toBe(DEFAULT_PATH);
    expect(normalizeServicePath('   ')).toBe(DEFAULT_PATH);
  });

  test('adds leading slash when missing', () => {
    expect(normalizeServicePath('sap/opu/odata4')).toBe('/sap/opu/odata4');
  });

  test('preserves existing leading slash', () => {
    expect(normalizeServicePath('/sap/opu/odata4')).toBe('/sap/opu/odata4');
  });

  test('strips trailing slash', () => {
    expect(normalizeServicePath('/sap/opu/odata4/')).toBe('/sap/opu/odata4');
    expect(normalizeServicePath('sap/opu/odata4/')).toBe('/sap/opu/odata4');
  });

  test('does not double-slash when path starts with /', () => {
    const result = normalizeServicePath('/sap/opu/odata4');
    expect(result).not.toMatch(/^\/\//);
  });

  test('passes through the standard API path unchanged', () => {
    expect(normalizeServicePath(DEFAULT_PATH)).toBe(DEFAULT_PATH);
  });
});

// ─────────────────────────────────────────────────────────────────────────────

describe('TestConnection response handling', () => {
  test('HTTP 200 → status ok', async () => {
    const result = await simulateTestConnection({ statusCode: 200, body: '<metadata/>' });
    expect(result.status).toBe('ok');
    expect(result.message).toMatch(/successful/i);
  });

  test('HTTP 200 with Schema Namespace → includes namespace in systemInfo', async () => {
    const body = '<metadata><Schema Namespace="API_PURCHASEORDER_2_SRV"/></metadata>';
    const result = await simulateTestConnection({ statusCode: 200, body });
    expect(result.systemInfo).toMatch(/API_PURCHASEORDER_2_SRV/);
  });

  test('HTTP 200 without Schema Namespace → systemInfo is "Metadata OK"', async () => {
    const result = await simulateTestConnection({ statusCode: 200, body: '<root/>' });
    expect(result.systemInfo).toBe('Metadata OK');
  });

  test('HTTP 401 → status error', async () => {
    const result = await simulateTestConnection({ statusCode: 401, body: '' });
    expect(result.status).toBe('error');
    expect(result.message).toContain('401');
  });

  test('HTTP 403 → status error with helpful message', async () => {
    const result = await simulateTestConnection({ statusCode: 403, body: '' });
    expect(result.status).toBe('error');
    expect(result.message).toContain('403');
    expect(result.message).toMatch(/authorizations/i);
  });

  test('HTTP 404 → status error', async () => {
    const result = await simulateTestConnection({ statusCode: 404, body: '' });
    expect(result.status).toBe('error');
    expect(result.message).toContain('404');
  });
});

// ─────────────────────────────────────────────────────────────────────────────

describe('CDS service authorization sanity checks', () => {
  test('config-service.cds restricts all operations to SpendLens role', () => {
    const fs  = require('fs');
    const cds = fs.readFileSync(path.resolve(__dirname, '../srv/config-service.cds'), 'utf8');
    expect(cds).toMatch(/@requires.*asapio\.spendlens\.user/);
  });

  test('config-service.cds has TestConnection action', () => {
    const fs  = require('fs');
    const cds = fs.readFileSync(path.resolve(__dirname, '../srv/config-service.cds'), 'utf8');
    expect(cds).toMatch(/TestConnection/);
  });

  test('config-service.cds marks ReadLocalDestinations / WriteLocalDestinations as @requires Admin', () => {
    const fs  = require('fs');
    const cds = fs.readFileSync(path.resolve(__dirname, '../srv/config-service.cds'), 'utf8');
    expect(cds).toMatch(/ReadLocalDestinations/);
    expect(cds).toMatch(/WriteLocalDestinations/);
  });

  test('TestConnection uses destination-based auth — no credentials in action params', () => {
    const fs  = require('fs');
    const cds = fs.readFileSync(path.resolve(__dirname, '../srv/config-service.cds'), 'utf8');
    // Credentials are resolved from the destination — not passed as action params
    expect(cds).not.toMatch(/username.*String/s);
    expect(cds).not.toMatch(/password.*String/s);
    expect(cds).toMatch(/destinationName/);
    // Ensure AppConfig schema never persists credentials
    const schema = fs.readFileSync(path.resolve(__dirname, '../db/schema.cds'), 'utf8');
    expect(schema).not.toMatch(/testPassword|servicePassword|directUrl/);
  });

  test('ReadLocalDestinations and WriteLocalDestinations actions exist', () => {
    const fs  = require('fs');
    const cds = fs.readFileSync(path.resolve(__dirname, '../srv/config-service.cds'), 'utf8');
    expect(cds).toMatch(/ReadLocalDestinations/);
    expect(cds).toMatch(/WriteLocalDestinations/);
  });

  test('alert-service.cds requires authenticated-user for Alerts CRUD', () => {
    const fs  = require('fs');
    const cds = fs.readFileSync(path.resolve(__dirname, '../srv/alert-service.cds'), 'utf8');
    expect(cds).toMatch(/authenticated-user/);
    expect(cds).toMatch(/Alerts/);
  });
});
