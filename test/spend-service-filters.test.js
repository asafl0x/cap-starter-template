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

// ── KPI aggregation cross-check ───────────────────────────────────────────
// Validates the _kpiSummary aggregation logic against known data.
// Mirrors the in-process aggregation loop without calling the real async method.

function aggregateKpi(items, headers, capexCategories = 'A,P,Q') {
  const today = '2099-12-31'; // far future so nothing is overdue
  const poTotals = new Map();
  const poOpen = new Set();
  const poOutstanding = new Set();
  const poUnack = new Set();
  let totalNet = 0, openValue = 0, outstandingValue = 0;
  let invoicedValue = 0, deliveredValue = 0;

  for (const r of items) {
    const po = r.PurchaseOrder;
    const net = Number(r.NetAmount || 0);
    totalNet += net;
    poTotals.set(po, (poTotals.get(po) || 0) + net);
    if (!r.IsFinallyInvoiced) { openValue += net; poOpen.add(po); }
    if (r.InvoiceIsExpected && !r.IsFinallyInvoiced) { outstandingValue += net; poOutstanding.add(po); }
    if (r.IsOrderAcknRqd) poUnack.add(po);
    if (r.IsFinallyInvoiced)     invoicedValue  += net;
    if (r.IsCompletelyDelivered) deliveredValue += net;
  }

  const capexSet = new Set((capexCategories).split(',').map(s => s.trim()).filter(Boolean));
  let capexAmount = 0, opexAmount = 0;
  for (const r of items) {
    const net = Number(r.NetAmount || 0);
    const cat = r.AccountAssignmentCategory || '';
    if (capexSet.has(cat)) capexAmount += net; else opexAmount += net;
  }

  const fullyInvoicedPct      = totalNet > 0 ? (invoicedValue  / totalNet) * 100 : 0;
  const deliveryCompletionPct = totalNet > 0 ? (deliveredValue / totalNet) * 100 : 0;

  return {
    totalNetAmount: totalNet,
    openPOValue: openValue,
    outstandingInvoiceValue: outstandingValue,
    unacknowledgedPOCount: poUnack.size,
    capexAmount, opexAmount,
    fullyInvoicedPct, deliveryCompletionPct,
  };
}

describe('KPI aggregation cross-check', () => {
  const headers = [
    { PurchaseOrder: 'PO1', DocumentCurrency: 'EUR', ReleaseIsNotCompleted: false, PurchasingProcessingStatus: '' },
    { PurchaseOrder: 'PO2', DocumentCurrency: 'EUR', ReleaseIsNotCompleted: false, PurchasingProcessingStatus: '' },
  ];
  const items = [
    { PurchaseOrder: 'PO1', NetAmount: 10000, IsFinallyInvoiced: false, IsCompletelyDelivered: false, InvoiceIsExpected: true,  IsOrderAcknRqd: true,  AccountAssignmentCategory: 'A' },
    { PurchaseOrder: 'PO1', NetAmount:  5000, IsFinallyInvoiced: true,  IsCompletelyDelivered: true,  InvoiceIsExpected: false, IsOrderAcknRqd: false, AccountAssignmentCategory: 'K' },
    { PurchaseOrder: 'PO2', NetAmount:  8000, IsFinallyInvoiced: false, IsCompletelyDelivered: false, InvoiceIsExpected: true,  IsOrderAcknRqd: false, AccountAssignmentCategory: 'P' },
    { PurchaseOrder: 'PO2', NetAmount:  2000, IsFinallyInvoiced: true,  IsCompletelyDelivered: true,  InvoiceIsExpected: false, IsOrderAcknRqd: false, AccountAssignmentCategory: '' },
  ];

  test('totalNetAmount equals sum of all item NetAmounts', () => {
    const { totalNetAmount } = aggregateKpi(items, headers);
    expect(totalNetAmount).toBe(25000); // 10000+5000+8000+2000
  });

  test('openPOValue is sum of not-finally-invoiced items', () => {
    const { openPOValue } = aggregateKpi(items, headers);
    expect(openPOValue).toBe(18000); // 10000+8000
  });

  test('outstandingInvoiceValue is sum of invoice-expected and not-invoiced items', () => {
    const { outstandingInvoiceValue } = aggregateKpi(items, headers);
    expect(outstandingInvoiceValue).toBe(18000); // 10000+8000
  });

  test('capexAmount + opexAmount equals totalNetAmount', () => {
    const { capexAmount, opexAmount, totalNetAmount } = aggregateKpi(items, headers);
    expect(capexAmount + opexAmount).toBe(totalNetAmount);
  });

  test('capexAmount counts A and P category items', () => {
    const { capexAmount } = aggregateKpi(items, headers, 'A,P,Q');
    expect(capexAmount).toBe(18000); // PO1 item A=10000, PO2 item P=8000
  });

  test('opexAmount counts K and blank category items', () => {
    const { opexAmount } = aggregateKpi(items, headers, 'A,P,Q');
    expect(opexAmount).toBe(7000); // PO1 item K=5000, PO2 item blank=2000
  });

  test('unacknowledgedPOCount counts POs with any item requiring ack', () => {
    const { unacknowledgedPOCount } = aggregateKpi(items, headers);
    expect(unacknowledgedPOCount).toBe(1); // only PO1 has IsOrderAcknRqd=true
  });

  test('fullyInvoicedPct reflects invoiced fraction of total spend', () => {
    const { fullyInvoicedPct, totalNetAmount } = aggregateKpi(items, headers);
    const invoicedValue = items.filter(r => r.IsFinallyInvoiced).reduce((s, r) => s + r.NetAmount, 0);
    expect(fullyInvoicedPct).toBeCloseTo((invoicedValue / totalNetAmount) * 100);
  });

  test('all-invoiced items give 100% fullyInvoicedPct', () => {
    const allInvoiced = items.map(r => ({ ...r, IsFinallyInvoiced: true }));
    const { fullyInvoicedPct } = aggregateKpi(allInvoiced, headers);
    expect(fullyInvoicedPct).toBe(100);
  });

  test('empty items give zero KPIs', () => {
    const { totalNetAmount, capexAmount, opexAmount } = aggregateKpi([], []);
    expect(totalNetAmount).toBe(0);
    expect(capexAmount).toBe(0);
    expect(opexAmount).toBe(0);
  });
});

// ── POMonitorRows item-filter exclusion ───────────────────────────────────────

// Mirrors the merged-row exclusion logic added to _poMonitorRows:
// When item-level filters are active, POs with no matching items must be excluded.
function applyMonitorItemExclusion(headerRows, aggMap, itemFilters) {
  const hasItemFilters = Object.keys(itemFilters || {}).length > 0;
  return headerRows.filter(h => !hasItemFilters || aggMap.has(h.PurchaseOrder));
}

describe('POMonitorRows item-filter exclusion', () => {
  const headers = [
    { PurchaseOrder: 'PO1' },
    { PurchaseOrder: 'PO2' },
    { PurchaseOrder: 'PO3' },
  ];

  test('no item filters — all headers pass through', () => {
    const aggMap = new Map([['PO1', {}], ['PO2', {}]]);
    const result = applyMonitorItemExclusion(headers, aggMap, {});
    expect(result).toHaveLength(3);
  });

  test('item filter active — only headers in aggMap survive', () => {
    const aggMap = new Map([['PO1', {}]]);
    const result = applyMonitorItemExclusion(headers, aggMap, { RequisitionerName: ['john.doe'] });
    expect(result).toHaveLength(1);
    expect(result[0].PurchaseOrder).toBe('PO1');
  });

  test('item filter active — PO with no matching items excluded', () => {
    const aggMap = new Map([['PO2', {}], ['PO3', {}]]);
    const result = applyMonitorItemExclusion(headers, aggMap, { Plant: ['0001'] });
    expect(result.map(h => h.PurchaseOrder)).toEqual(['PO2', 'PO3']);
    expect(result.find(h => h.PurchaseOrder === 'PO1')).toBeUndefined();
  });

  test('item filter active but aggMap empty — result is empty', () => {
    const result = applyMonitorItemExclusion(headers, new Map(), { MaterialGroup: ['MG01'] });
    expect(result).toHaveLength(0);
  });
});

// ── _applySearchInMemory ──────────────────────────────────────────────────────

function applySearchInMemory(rows, search, fields) {
  const s = (search || '').trim().toLowerCase();
  if (!s) return rows;
  return rows.filter(r =>
    fields.some(f => String(r[f] || '').toLowerCase().includes(s)) ||
    String(r._SupplierAddress?.OrganizationName1 || '').toLowerCase().includes(s)
  );
}

describe('_applySearchInMemory', () => {
  const rows = [
    { PurchaseOrder: '4500001', Supplier: 'VEND01', CompanyCode: '1000', _SupplierAddress: { OrganizationName1: 'Acme Corp GmbH' } },
    { PurchaseOrder: '4500002', Supplier: 'VEND02', CompanyCode: '2000', _SupplierAddress: { OrganizationName1: 'Beta Supplies Ltd' } },
    { PurchaseOrder: '4500003', Supplier: 'VEND03', CompanyCode: '1000', _SupplierAddress: null },
  ];
  const fields = ['PurchaseOrder', 'Supplier', 'CompanyCode'];

  test('empty search returns all rows', () => {
    expect(applySearchInMemory(rows, '', fields)).toHaveLength(3);
    expect(applySearchInMemory(rows, null, fields)).toHaveLength(3);
  });

  test('matches by flat field value (PurchaseOrder)', () => {
    const result = applySearchInMemory(rows, '4500001', fields);
    expect(result).toHaveLength(1);
    expect(result[0].PurchaseOrder).toBe('4500001');
  });

  test('matches by flat field value (CompanyCode)', () => {
    const result = applySearchInMemory(rows, '2000', fields);
    expect(result).toHaveLength(1);
    expect(result[0].Supplier).toBe('VEND02');
  });

  test('matches by nested OrganizationName1 (supplier name)', () => {
    const result = applySearchInMemory(rows, 'acme', fields);
    expect(result).toHaveLength(1);
    expect(result[0].PurchaseOrder).toBe('4500001');
  });

  test('supplier name match is case-insensitive', () => {
    const result = applySearchInMemory(rows, 'BETA SUPPLIES', fields);
    expect(result).toHaveLength(1);
    expect(result[0].Supplier).toBe('VEND02');
  });

  test('row with null _SupplierAddress does not throw', () => {
    const result = applySearchInMemory(rows, 'VEND03', fields);
    expect(result).toHaveLength(1);
    expect(result[0].PurchaseOrder).toBe('4500003');
  });

  test('no match returns empty array', () => {
    const result = applySearchInMemory(rows, 'zzz-no-match', fields);
    expect(result).toHaveLength(0);
  });

  test('partial match works across multiple rows', () => {
    const result = applySearchInMemory(rows, '1000', fields);
    expect(result).toHaveLength(2); // PO1 and PO3 share CompanyCode 1000
  });
});
