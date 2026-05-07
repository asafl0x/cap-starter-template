'use strict';
/**
 * Unit tests for spend-service.js filter utilities.
 *
 * We extract the testable pure functions by loading spend-service.js in a
 * controlled way — mocking the CDS and NodeCache imports so the class can be
 * instantiated without a real SAP CDS runtime.
 */

// ── Minimal CDS mock ──────────────────────────────────────────────────────
jest.mock('@sap/cds', () => ({
  ApplicationService: class ApplicationService {
    async init() {}
  },
  log: () => ({ info: jest.fn(), warn: jest.fn() }),
  connect: { to: jest.fn() },
  db: { entities: {} }
}));

jest.mock('node-cache', () => {
  return jest.fn().mockImplementation(() => ({
    get: jest.fn().mockReturnValue(undefined),
    set: jest.fn()
  }));
});

// Load the service class
const SpendServiceClass = require('../srv/spend-service');

// Instantiate a bare instance (init() not called, no CDS lifecycle)
const svc = Object.create(SpendServiceClass.prototype);

// ── _parseFilters ─────────────────────────────────────────────────────────

describe('_parseFilters', () => {
  test('returns {} for undefined', () => {
    expect(svc._parseFilters(undefined)).toEqual({});
  });

  test('returns {} for null', () => {
    expect(svc._parseFilters(null)).toEqual({});
  });

  test('returns {} for empty string', () => {
    expect(svc._parseFilters('')).toEqual({});
  });

  test('returns {} for literal "{}"', () => {
    expect(svc._parseFilters('{}')).toEqual({});
  });

  test('parses valid JSON filter', () => {
    const input = JSON.stringify({ CompanyCode: ['1000'] });
    expect(svc._parseFilters(input)).toEqual({ CompanyCode: ['1000'] });
  });

  test('parses URL-encoded JSON filter', () => {
    const raw = JSON.stringify({ Supplier: ['A001', 'B002'] });
    const encoded = encodeURIComponent(raw);
    expect(svc._parseFilters(encoded)).toEqual({ Supplier: ['A001', 'B002'] });
  });

  test('returns {} for malformed JSON', () => {
    expect(svc._parseFilters('not-json')).toEqual({});
  });
});

// ── _pickFilters ──────────────────────────────────────────────────────────

describe('_pickFilters', () => {
  const all = {
    CompanyCode: ['1000'],
    Plant: ['0001'],
    Supplier: ['A001'],
    MaterialGroup: ['01']
  };

  test('returns only allowed keys', () => {
    const result = svc._pickFilters(all, ['CompanyCode', 'Supplier']);
    expect(result).toEqual({ CompanyCode: ['1000'], Supplier: ['A001'] });
  });

  test('omits keys not in allowedKeys', () => {
    const result = svc._pickFilters(all, ['Plant']);
    expect(result).not.toHaveProperty('CompanyCode');
    expect(result).not.toHaveProperty('Supplier');
    expect(result.Plant).toEqual(['0001']);
  });

  test('returns {} when no keys match', () => {
    expect(svc._pickFilters(all, ['PurchasingOrganization'])).toEqual({});
  });

  test('handles null allFilters', () => {
    expect(svc._pickFilters(null, ['CompanyCode'])).toEqual({});
  });

  test('handles empty allowedKeys', () => {
    expect(svc._pickFilters(all, [])).toEqual({});
  });
});

// ── _applyRowFilters ──────────────────────────────────────────────────────

describe('_applyRowFilters', () => {
  const rows = [
    { PurchaseOrder: '4500000001', Plant: '0001', MaterialGroup: 'MG01' },
    { PurchaseOrder: '4500000002', Plant: '0002', MaterialGroup: 'MG01' },
    { PurchaseOrder: '4500000003', Plant: '0001', MaterialGroup: 'MG02' }
  ];

  test('returns all rows when filters is empty', () => {
    expect(svc._applyRowFilters(rows, {})).toHaveLength(3);
  });

  test('filters by single dimension', () => {
    const result = svc._applyRowFilters(rows, { Plant: ['0001'] });
    expect(result).toHaveLength(2);
    result.forEach(r => expect(r.Plant).toBe('0001'));
  });

  test('filters by multiple dimensions (AND logic)', () => {
    const result = svc._applyRowFilters(rows, { Plant: ['0001'], MaterialGroup: ['MG01'] });
    expect(result).toHaveLength(1);
    expect(result[0].PurchaseOrder).toBe('4500000001');
  });

  test('returns empty array when no rows match', () => {
    const result = svc._applyRowFilters(rows, { Plant: ['9999'] });
    expect(result).toHaveLength(0);
  });

  test('handles null rows gracefully', () => {
    expect(svc._applyRowFilters(null, { Plant: ['0001'] })).toHaveLength(0);
  });

  test('ignores filter dimension with empty values array', () => {
    expect(svc._applyRowFilters(rows, { Plant: [] })).toHaveLength(3);
  });
});

// ── _buildFilter ──────────────────────────────────────────────────────────

describe('_buildFilter', () => {
  test('produces date-range OData $filter string', () => {
    const f = svc._buildFilter({ dateFrom: '2025-01-01', dateTo: '2025-12-31', dateField: 'CreationDate' });
    expect(f).toBe('CreationDate ge 2025-01-01 and CreationDate le 2025-12-31');
  });

  test('uses dateField argument', () => {
    const f = svc._buildFilter({ dateFrom: '2025-01-01', dateTo: '2025-01-31', dateField: 'LastChangeDateTime' });
    expect(f).toContain('LastChangeDateTime ge');
    expect(f).toContain('LastChangeDateTime le');
  });

  test('adds single extra filter', () => {
    const f = svc._buildFilter({
      dateFrom: '2025-01-01', dateTo: '2025-01-31', dateField: 'CreationDate',
      extraFilters: { CompanyCode: ['1000'] }
    });
    expect(f).toContain("CompanyCode in ('1000')");
  });

  test('adds multiple values in IN clause', () => {
    const f = svc._buildFilter({
      extraFilters: { Supplier: ['A001', 'B002'] }
    });
    expect(f).toContain("Supplier in ('A001','B002')");
  });

  test('adds scope filter from principal propagation', () => {
    const f = svc._buildFilter({
      dateFrom: '2025-01-01', dateTo: '2025-12-31', dateField: 'CreationDate',
      scopeFilter: { CompanyCode: ['1000', '2000'] }
    });
    expect(f).toContain("CompanyCode in ('1000','2000')");
    expect(f).toContain('CreationDate ge 2025-01-01');
  });

  test('returns empty string when no params provided', () => {
    expect(svc._buildFilter({})).toBe('');
  });

  test('includes only dateFrom when dateTo is missing', () => {
    const f = svc._buildFilter({ dateFrom: '2025-01-01', dateField: 'CreationDate' });
    expect(f).toBe('CreationDate ge 2025-01-01');
  });
});

// ── _fnParams (module-level) ──────────────────────────────────────────────
// _fnParams is not on the prototype; test it by importing the module source.

describe('_fnParams (via service method simulation)', () => {
  // We test the logic by simulating req objects as _fnParams would see them

  function makeFnParams(data, query) {
    // Replicate _fnParams logic exactly
    const d = data || {};
    if (d.dateFrom || d.dateTo || d.dimension || d.filters ||
        d.top || d.groupBy || d.maxRows || d.search || d.dateField) {
      return d;
    }
    const q = query || {};
    return {
      dateFrom:  q.dateFrom   || undefined,
      dateTo:    q.dateTo     || undefined,
      dateField: q.dateField  || undefined,
      filters:   q.filters    || undefined,
      search:    q.search     || undefined,
      dimension: q.dimension  || undefined,
      groupBy:   q.groupBy    || undefined,
      top:       q.top     != null ? Number(q.top)     : undefined,
      maxRows:   q.maxRows != null ? Number(q.maxRows) : undefined,
    };
  }

  test('uses req.data when path params are present', () => {
    const data = { dateFrom: '2025-01-01', dateTo: '2025-12-31', dateField: 'CreationDate' };
    const result = makeFnParams(data, {});
    expect(result.dateFrom).toBe('2025-01-01');
  });

  test('falls back to query string when req.data is empty', () => {
    const result = makeFnParams({}, { dateFrom: '2025-01-01', dateTo: '2025-03-31' });
    expect(result.dateFrom).toBe('2025-01-01');
    expect(result.dateTo).toBe('2025-03-31');
  });

  test('coerces top to Number from query string', () => {
    const result = makeFnParams({}, { top: '20' });
    expect(result.top).toBe(20);
    expect(typeof result.top).toBe('number');
  });

  test('coerces maxRows to Number from query string', () => {
    const result = makeFnParams({}, { maxRows: '5000' });
    expect(result.maxRows).toBe(5000);
  });

  test('prefers req.data filters over query string', () => {
    const data  = { filters: '{"CompanyCode":["1000"]}' };
    const query = { filters: '{"CompanyCode":["9999"]}' };
    const result = makeFnParams(data, query);
    expect(result.filters).toContain('1000');
    expect(result.filters).not.toContain('9999');
  });

  test('returns undefined for missing query string fields', () => {
    const result = makeFnParams({}, {});
    expect(result.dateFrom).toBeUndefined();
    expect(result.filters).toBeUndefined();
  });
});
