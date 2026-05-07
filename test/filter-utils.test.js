'use strict';
/**
 * Unit tests for app/spendlens/webapp/lib/FilterUtils.js
 *
 * Tests: buildFilters, buildFnUrl, buildPOFilters
 */
const { buildFilters, buildFnUrl, buildPOFilters, buildItemFilter } = require('../app/spendlens/webapp/lib/FilterUtils');

// ── buildFilters ───────────────────────────────────────────────────────────

describe('buildFilters', () => {
  test('returns empty string when activeFilters is null', () => {
    expect(buildFilters(null)).toBe('');
  });

  test('returns empty string when all arrays are empty', () => {
    expect(buildFilters({
      CompanyCode: [], Supplier: [], Plant: [], MaterialGroup: [],
      PurchasingOrganization: [], PurchasingGroup: []
    })).toBe('');
  });

  test('includes only dimensions with values', () => {
    const result = buildFilters({ CompanyCode: ['1000'], Supplier: [], Plant: [] });
    expect(result).toBe(JSON.stringify({ CompanyCode: ['1000'] }));
  });

  test('includes multiple selected dimensions', () => {
    const af = { CompanyCode: ['1000', '2000'], Supplier: ['A001'], Plant: [], MaterialGroup: ['MG1'] };
    const parsed = JSON.parse(buildFilters(af));
    expect(parsed.CompanyCode).toEqual(['1000', '2000']);
    expect(parsed.Supplier).toEqual(['A001']);
    expect(parsed.MaterialGroup).toEqual(['MG1']);
    expect(parsed.Plant).toBeUndefined();
  });

  test('returns empty string when activeFilters is undefined', () => {
    expect(buildFilters(undefined)).toBe('');
  });

  test('preserves multiple values per dimension', () => {
    const af = { Supplier: ['A001', 'B002', 'C003'] };
    const parsed = JSON.parse(buildFilters(af));
    expect(parsed.Supplier).toHaveLength(3);
  });
});

// ── buildFnUrl ────────────────────────────────────────────────────────────

describe('buildFnUrl', () => {
  test('produces OData date literals without quotes', () => {
    const url = buildFnUrl('/spend/KpiSummary', { dateFrom: '2025-01-01', dateTo: '2025-12-31' });
    expect(url).toContain('dateFrom=2025-01-01');
    expect(url).toContain('dateTo=2025-12-31');
    expect(url).not.toContain("dateFrom='");
  });

  test('wraps string params in single quotes', () => {
    const url = buildFnUrl('/spend/KpiSummary', { dateField: 'CreationDate' });
    expect(url).toContain("dateField='CreationDate'");
  });

  test('emits numeric params without quotes', () => {
    const url = buildFnUrl('/spend/TopSuppliers', { top: 5 });
    expect(url).toContain('top=5');
    expect(url).not.toContain("top='5'");
  });

  test('skips null and empty params', () => {
    const url = buildFnUrl('/spend/KpiSummary', { dateFrom: '2025-01-01', filters: null, search: '' });
    expect(url).not.toContain('filters');
    expect(url).not.toContain('search');
  });

  test('URL-encodes special chars in filter JSON', () => {
    const filters = JSON.stringify({ Supplier: ['ABC & Co'] });
    const url = buildFnUrl('/spend/KpiSummary', { filters });
    // Should not contain raw { or " in the path
    expect(url).not.toMatch(/filters=\{/);
  });

  test('escapes internal single-quotes in string params', () => {
    const url = buildFnUrl('/spend/KpiSummary', { dateField: "O'Brien" });
    // OData escaping: ' → ''
    expect(url).toContain("dateField='O''Brien'");
  });

  test('full URL format is correct', () => {
    const url = buildFnUrl('/spend/KpiSummary', {
      dateFrom: '2025-01-01', dateTo: '2025-12-31', dateField: 'CreationDate', top: 10
    });
    expect(url).toMatch(/^\/spend\/KpiSummary\(dateFrom=2025-01-01,dateTo=2025-12-31,dateField='CreationDate',top=10\)$/);
  });
});

// ── buildPOFilters ────────────────────────────────────────────────────────

describe('buildPOFilters', () => {
  test('produces date range in header filter', () => {
    const { headerFilter } = buildPOFilters({
      dateFrom: '2025-01-01', dateTo: '2025-12-31', dateField: 'CreationDate'
    });
    expect(headerFilter).toContain('CreationDate ge 2025-01-01');
    expect(headerFilter).toContain('CreationDate le 2025-12-31');
  });

  test('puts CompanyCode in both header and item filter', () => {
    const { headerFilter, itemFilter } = buildPOFilters({
      dateFrom: '2025-01-01', dateTo: '2025-12-31',
      activeFilters: { CompanyCode: ['1000'] }
    });
    expect(headerFilter).toContain("CompanyCode in ('1000')");
    expect(itemFilter).toContain("CompanyCode in ('1000')");
  });

  test('puts PurchasingOrganization only in header filter', () => {
    const { headerFilter, itemFilter } = buildPOFilters({
      activeFilters: { PurchasingOrganization: ['PORG1'] }
    });
    expect(headerFilter).toContain("PurchasingOrganization in ('PORG1')");
    expect(itemFilter).not.toContain('PurchasingOrganization');
  });

  test('puts Plant only in item filter', () => {
    const { headerFilter, itemFilter } = buildPOFilters({
      activeFilters: { Plant: ['0001', '0002'] }
    });
    expect(itemFilter).toContain("Plant in ('0001','0002')");
    expect(headerFilter).not.toContain('Plant');
  });

  test('puts MaterialGroup only in item filter', () => {
    const { headerFilter, itemFilter } = buildPOFilters({
      activeFilters: { MaterialGroup: ['01'] }
    });
    expect(itemFilter).toContain("MaterialGroup in ('01')");
    expect(headerFilter).not.toContain('MaterialGroup');
  });

  test('Supplier drilldown goes to header filter', () => {
    const { headerFilter, itemFilter } = buildPOFilters({
      drillFilter: { dim: 'Supplier', val: 'A001' }
    });
    expect(headerFilter).toContain("Supplier eq 'A001'");
    expect(itemFilter).not.toContain('Supplier');
  });

  test('Plant drilldown goes to item filter', () => {
    const { headerFilter, itemFilter } = buildPOFilters({
      drillFilter: { dim: 'Plant', val: '0001' }
    });
    expect(itemFilter).toContain("Plant eq '0001'");
    expect(headerFilter).not.toContain('Plant');
  });

  test('empty activeFilters produces date-only header filter', () => {
    const { headerFilter, itemFilter } = buildPOFilters({
      dateFrom: '2025-01-01', dateTo: '2025-12-31',
      activeFilters: {}
    });
    expect(headerFilter).toBe('CreationDate ge 2025-01-01 and CreationDate le 2025-12-31');
    expect(itemFilter).toBe('');
  });

  test('multiple values produce IN clause', () => {
    const { headerFilter } = buildPOFilters({
      activeFilters: { Supplier: ['A001', 'B002'] }
    });
    expect(headerFilter).toContain("Supplier in ('A001','B002')");
  });
});

// ── buildItemFilter ───────────────────────────────────────────────────────────

describe('buildItemFilter', () => {
  test('produces PurchaseOrder in() for given PO numbers', () => {
    const result = buildItemFilter(['4500001', '4500002'], '');
    expect(result).toBe("PurchaseOrder in ('4500001','4500002')");
  });

  test('prepends extraFilter before the PO in() clause', () => {
    const result = buildItemFilter(['4500001'], "Plant in ('1000')");
    expect(result).toBe("Plant in ('1000') and PurchaseOrder in ('4500001')");
  });

  test('returns only extraFilter when PO array is empty', () => {
    const result = buildItemFilter([], "MaterialGroup in ('01')");
    expect(result).toBe("MaterialGroup in ('01')");
  });

  test('returns empty string when both inputs are empty', () => {
    expect(buildItemFilter([], '')).toBe('');
  });

  test('returns empty string when poNumbers is null and extraFilter is empty', () => {
    expect(buildItemFilter(null, '')).toBe('');
  });

  test('handles 200+ PO numbers without errors', () => {
    const pos = Array.from({ length: 250 }, (_, i) => `PO${String(i).padStart(7, '0')}`);
    const result = buildItemFilter(pos, '');
    expect(result).toContain("PurchaseOrder in (");
    expect(result).toContain("'PO0000000'");
    expect(result).toContain("'PO0000249'");
  });

  test('correctly quotes each PO number with single quotes', () => {
    const result = buildItemFilter(['ABC', 'DEF'], '');
    expect(result).toContain("'ABC'");
    expect(result).toContain("'DEF'");
    expect(result).not.toMatch(/PurchaseOrder in \([^']/);
  });

  test('null extraFilter is treated as absent', () => {
    const result = buildItemFilter(['PO1'], null);
    expect(result).toBe("PurchaseOrder in ('PO1')");
  });
});
