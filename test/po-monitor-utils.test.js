'use strict';
/**
 * Unit tests for app/spendlens/webapp/lib/POMonitorUtils.js
 * Tests: aggregateItems, mergeRows, filterRows
 */
const { aggregateItems, mergeRows, filterRows } = require('../app/spendlens/webapp/lib/POMonitorUtils');

// ── aggregateItems ────────────────────────────────────────────────────────────

describe('aggregateItems', () => {
  function item(overrides) {
    return {
      PurchaseOrder: 'PO1', PurchaseOrderItem: '00001',
      NetAmount: 0, DocumentCurrency: 'EUR',
      IsCompletelyDelivered: true, IsFinallyInvoiced: true,
      IsOrderAcknRqd: false, InvoiceIsExpected: false,
      Plant: '', MaterialGroup: '',
      GoodsReceiptLatestCreationDate: '',
      ...overrides
    };
  }

  test('sums NetAmount across items for the same PO', () => {
    const items = [item({ NetAmount: 100 }), item({ NetAmount: 200 })];
    expect(aggregateItems(items).get('PO1').netAmount).toBe(300);
  });

  test('aggregates multiple POs independently', () => {
    const items = [
      item({ PurchaseOrder: 'PO1', NetAmount: 100 }),
      item({ PurchaseOrder: 'PO2', NetAmount: 250 }),
    ];
    const map = aggregateItems(items);
    expect(map.get('PO1').netAmount).toBe(100);
    expect(map.get('PO2').netAmount).toBe(250);
  });

  test('isCompletelyDelivered is false if ANY item is not delivered', () => {
    const items = [
      item({ IsCompletelyDelivered: true }),
      item({ IsCompletelyDelivered: false }),
    ];
    expect(aggregateItems(items).get('PO1').isCompletelyDelivered).toBe(false);
  });

  test('isCompletelyDelivered is true when all items are delivered', () => {
    const items = [item({ IsCompletelyDelivered: true }), item({ IsCompletelyDelivered: true })];
    expect(aggregateItems(items).get('PO1').isCompletelyDelivered).toBe(true);
  });

  test('isFinallyInvoiced is false if ANY item is not invoiced', () => {
    const items = [
      item({ IsFinallyInvoiced: true }),
      item({ IsFinallyInvoiced: false }),
    ];
    expect(aggregateItems(items).get('PO1').isFinallyInvoiced).toBe(false);
  });

  test('isOrderAcknRqd is true if ANY item requires acknowledgement', () => {
    const items = [
      item({ IsOrderAcknRqd: false }),
      item({ IsOrderAcknRqd: true }),
    ];
    expect(aggregateItems(items).get('PO1').isOrderAcknRqd).toBe(true);
  });

  test('grlcDate tracks the EARLIEST GoodsReceiptLatestCreationDate', () => {
    const items = [
      item({ GoodsReceiptLatestCreationDate: '2025-06-01' }),
      item({ GoodsReceiptLatestCreationDate: '2025-03-01' }),
      item({ GoodsReceiptLatestCreationDate: '2025-09-01' }),
    ];
    expect(aggregateItems(items).get('PO1').grlcDate).toBe('2025-03-01');
  });

  test('grlcDate ignores null/empty dates when a real date exists', () => {
    const items = [
      item({ GoodsReceiptLatestCreationDate: '' }),
      item({ GoodsReceiptLatestCreationDate: '2025-05-01' }),
    ];
    expect(aggregateItems(items).get('PO1').grlcDate).toBe('2025-05-01');
  });

  test('grlcDate stays empty when all items have no date', () => {
    const items = [item({ GoodsReceiptLatestCreationDate: '' }), item({ GoodsReceiptLatestCreationDate: null })];
    expect(aggregateItems(items).get('PO1').grlcDate).toBe('');
  });

  test('collects unique Plants via Set', () => {
    const items = [
      item({ Plant: 'P001' }), item({ Plant: 'P001' }), item({ Plant: 'P002' }),
    ];
    expect(aggregateItems(items).get('PO1').plants.size).toBe(2);
  });

  test('collects unique MaterialGroups via Set', () => {
    const items = [
      item({ MaterialGroup: 'MG1' }), item({ MaterialGroup: 'MG2' }),
    ];
    expect(aggregateItems(items).get('PO1').materialGroups.size).toBe(2);
  });

  test('returns empty Map for empty input', () => {
    expect(aggregateItems([]).size).toBe(0);
  });
});

// ── mergeRows ─────────────────────────────────────────────────────────────────

describe('mergeRows', () => {
  const TODAY = '2025-06-15';

  function header(overrides) {
    return {
      PurchaseOrder: 'PO1', Supplier: 'S001', DocumentCurrency: 'EUR',
      ReleaseIsNotCompleted: false,
      ...overrides
    };
  }

  function agg(overrides) {
    return {
      netAmount: 500, cur: 'EUR',
      plants: new Set(['P001']), materialGroups: new Set(['MG1']),
      isCompletelyDelivered: false, isFinallyInvoiced: false,
      isOrderAcknRqd: false, invoiceIsExpected: false,
      grlcDate: '2025-12-01',
      ...overrides
    };
  }

  test('extracts supplier name from _SupplierAddress navigation', () => {
    const headers = [header({ _SupplierAddress: { OrganizationName1: 'Acme Corp' } })];
    const [row] = mergeRows(headers, new Map([['PO1', agg()]]), TODAY);
    expect(row._supplierName).toBe('Acme Corp');
  });

  test('_supplierName is empty string when _SupplierAddress is absent', () => {
    const [row] = mergeRows([header()], new Map([['PO1', agg()]]), TODAY);
    expect(row._supplierName).toBe('');
  });

  test('_grlcDate holds the earliest delivery deadline', () => {
    const [row] = mergeRows([header()], new Map([['PO1', agg({ grlcDate: '2025-03-01' })]]), TODAY);
    expect(row._grlcDate).toBe('2025-03-01');
  });

  test('_isOverdue is true when grlcDate < today and not fully delivered', () => {
    const [row] = mergeRows([header()], new Map([['PO1', agg({ grlcDate: '2025-01-01', isCompletelyDelivered: false })]]), TODAY);
    expect(row._isOverdue).toBe(true);
  });

  test('_isOverdue is false when grlcDate is in the future', () => {
    const [row] = mergeRows([header()], new Map([['PO1', agg({ grlcDate: '2025-12-31', isCompletelyDelivered: false })]]), TODAY);
    expect(row._isOverdue).toBe(false);
  });

  test('_isOverdue is false when delivery is complete even if date has passed', () => {
    const [row] = mergeRows([header()], new Map([['PO1', agg({ grlcDate: '2025-01-01', isCompletelyDelivered: true })]]), TODAY);
    expect(row._isOverdue).toBe(false);
  });

  test('_isOverdue is false when grlcDate is empty', () => {
    const [row] = mergeRows([header()], new Map([['PO1', agg({ grlcDate: '', isCompletelyDelivered: false })]]), TODAY);
    expect(row._isOverdue).toBe(false);
  });

  test('_isUnack reflects isOrderAcknRqd from items', () => {
    const [unackRow] = mergeRows([header()], new Map([['PO1', agg({ isOrderAcknRqd: true })]]), TODAY);
    const [ackRow]   = mergeRows([header()], new Map([['PO1', agg({ isOrderAcknRqd: false })]]), TODAY);
    expect(unackRow._isUnack).toBe(true);
    expect(ackRow._isUnack).toBe(false);
  });

  test('joins plants into comma-separated string', () => {
    const plants = new Set(['P001', 'P002', 'P003']);
    const [row] = mergeRows([header()], new Map([['PO1', agg({ plants })]]), TODAY);
    const result = row._plants.split(', ').sort();
    expect(result).toEqual(['P001', 'P002', 'P003'].sort());
  });

  test('headers with no item data get safe defaults', () => {
    const [row] = mergeRows([header()], new Map(), TODAY);
    expect(row._netAmount).toBe(0);
    expect(row._plants).toBe('');
    expect(row._grlcDate).toBe('');
    expect(row._isOverdue).toBe(false);
    expect(row._isUnack).toBe(false);
  });

  test('original header fields are preserved in merged row', () => {
    const [row] = mergeRows([header({ CompanyCode: '1000' })], new Map([['PO1', agg()]]), TODAY);
    expect(row.CompanyCode).toBe('1000');
    expect(row.PurchaseOrder).toBe('PO1');
  });
});

// ── filterRows ────────────────────────────────────────────────────────────────

describe('filterRows', () => {
  const rows = [
    { PurchaseOrder: 'PO1', Supplier: 'S001', _supplierName: 'Acme Corp',  _isOverdue: true,  _isUnack: false, ReleaseIsNotCompleted: false },
    { PurchaseOrder: 'PO2', Supplier: 'S002', _supplierName: 'Beta Ltd',   _isOverdue: false, _isUnack: true,  ReleaseIsNotCompleted: false },
    { PurchaseOrder: 'PO3', Supplier: 'S003', _supplierName: 'Gamma GmbH', _isOverdue: false, _isUnack: false, ReleaseIsNotCompleted: true  },
    { PurchaseOrder: 'PO4', Supplier: 'S004', _supplierName: 'Delta AG',   _isOverdue: false, _isUnack: false, ReleaseIsNotCompleted: false },
  ];

  test('"all" tab returns all rows unchanged', () => {
    expect(filterRows(rows, 'all', '')).toHaveLength(4);
  });

  test('"overdue" tab returns only overdue rows', () => {
    const result = filterRows(rows, 'overdue', '');
    expect(result).toHaveLength(1);
    expect(result[0].PurchaseOrder).toBe('PO1');
  });

  test('"pendingRelease" tab returns rows with ReleaseIsNotCompleted', () => {
    const result = filterRows(rows, 'pendingRelease', '');
    expect(result).toHaveLength(1);
    expect(result[0].PurchaseOrder).toBe('PO3');
  });

  test('"unacknowledged" tab returns rows with _isUnack', () => {
    const result = filterRows(rows, 'unacknowledged', '');
    expect(result).toHaveLength(1);
    expect(result[0].PurchaseOrder).toBe('PO2');
  });

  test('empty tabs return nothing when no rows match', () => {
    const noOverdue = rows.filter(r => !r._isOverdue);
    expect(filterRows(noOverdue, 'overdue', '')).toHaveLength(0);
  });

  test('search filters by PO number (case-insensitive)', () => {
    expect(filterRows(rows, 'all', 'po2')).toHaveLength(1);
    expect(filterRows(rows, 'all', 'PO2')).toHaveLength(1);
  });

  test('search filters by Supplier ID', () => {
    const result = filterRows(rows, 'all', 's003');
    expect(result).toHaveLength(1);
    expect(result[0].Supplier).toBe('S003');
  });

  test('search filters by supplier name', () => {
    const result = filterRows(rows, 'all', 'acme');
    expect(result).toHaveLength(1);
    expect(result[0]._supplierName).toBe('Acme Corp');
  });

  test('partial supplier name match works', () => {
    expect(filterRows(rows, 'all', 'gmbh')).toHaveLength(1);
    expect(filterRows(rows, 'all', 'gmbh')[0].PurchaseOrder).toBe('PO3');
  });

  test('tab + search combine as AND', () => {
    const mixed = [
      { PurchaseOrder: 'PO1', Supplier: 'S001', _supplierName: 'Acme', _isOverdue: true,  _isUnack: false, ReleaseIsNotCompleted: false },
      { PurchaseOrder: 'PO2', Supplier: 'S002', _supplierName: 'Beta', _isOverdue: true,  _isUnack: false, ReleaseIsNotCompleted: false },
    ];
    const result = filterRows(mixed, 'overdue', 'acme');
    expect(result).toHaveLength(1);
    expect(result[0].PurchaseOrder).toBe('PO1');
  });

  test('empty search returns all rows for a tab', () => {
    expect(filterRows(rows, 'all', '')).toHaveLength(4);
  });

  test('search with no matches returns empty array', () => {
    expect(filterRows(rows, 'all', 'xyzzy')).toHaveLength(0);
  });

  test('"blocked" tab returns only rows with PurchasingProcessingStatus=B', () => {
    const mixed = [
      ...rows,
      { PurchaseOrder: 'PO5', Supplier: 'S005', _supplierName: 'Epsilon', _isOverdue: false, _isUnack: false, ReleaseIsNotCompleted: false, PurchasingProcessingStatus: 'B' },
      { PurchaseOrder: 'PO6', Supplier: 'S006', _supplierName: 'Zeta',    _isOverdue: false, _isUnack: false, ReleaseIsNotCompleted: false, PurchasingProcessingStatus: 'B' },
    ];
    const result = filterRows(mixed, 'blocked', '');
    expect(result).toHaveLength(2);
    expect(result.every(r => r.PurchasingProcessingStatus === 'B')).toBe(true);
  });

  test('"blocked" tab returns nothing when no rows have status B', () => {
    expect(filterRows(rows, 'blocked', '')).toHaveLength(0);
  });

  test('"notInvoiced" tab returns only rows where _isFinallyInvoiced is falsy', () => {
    const mixed = [
      { PurchaseOrder: 'PO1', Supplier: 'S001', _supplierName: 'Acme', _isOverdue: false, _isUnack: false, ReleaseIsNotCompleted: false, _isFinallyInvoiced: false },
      { PurchaseOrder: 'PO2', Supplier: 'S002', _supplierName: 'Beta', _isOverdue: false, _isUnack: false, ReleaseIsNotCompleted: false, _isFinallyInvoiced: true  },
      { PurchaseOrder: 'PO3', Supplier: 'S003', _supplierName: 'Gamma', _isOverdue: false, _isUnack: false, ReleaseIsNotCompleted: false, _isFinallyInvoiced: false },
    ];
    const result = filterRows(mixed, 'notInvoiced', '');
    expect(result).toHaveLength(2);
    expect(result.map(r => r.PurchaseOrder).sort()).toEqual(['PO1', 'PO3']);
  });

  test('"notInvoiced" tab returns nothing when all rows are finally invoiced', () => {
    const invoiced = [
      { PurchaseOrder: 'PO1', Supplier: 'S001', _supplierName: 'A', _isOverdue: false, _isUnack: false, ReleaseIsNotCompleted: false, _isFinallyInvoiced: true },
    ];
    expect(filterRows(invoiced, 'notInvoiced', '')).toHaveLength(0);
  });

  test('"blocked" tab combined with search filters correctly', () => {
    const mixed = [
      { PurchaseOrder: 'PO5', Supplier: 'S005', _supplierName: 'Epsilon', _isOverdue: false, _isUnack: false, ReleaseIsNotCompleted: false, PurchasingProcessingStatus: 'B' },
      { PurchaseOrder: 'PO6', Supplier: 'S006', _supplierName: 'Zeta',    _isOverdue: false, _isUnack: false, ReleaseIsNotCompleted: false, PurchasingProcessingStatus: 'B' },
    ];
    const result = filterRows(mixed, 'blocked', 'PO5');
    expect(result).toHaveLength(1);
    expect(result[0].PurchaseOrder).toBe('PO5');
  });

  // ── Extended search field coverage ────────────────────────────────────────

  const extRows = [
    { PurchaseOrder: 'PO10', Supplier: 'S010', _supplierName: 'ACME Corp', _description: 'Office Supplies', CompanyCode: '1000', PurchasingGroup: 'GRP01', PurchasingOrganization: 'EURP', _plants: '0001, 0002', _materialGroups: 'MG001', CreatedByUser: 'john.doe', _isOverdue: false, _isUnack: false, ReleaseIsNotCompleted: false, _isFinallyInvoiced: true, PurchasingProcessingStatus: '' },
    { PurchaseOrder: 'PO11', Supplier: 'S011', _supplierName: 'Beta GmbH',  _description: 'IT Equipment',   CompanyCode: '2000', PurchasingGroup: 'GRP02', PurchasingOrganization: 'AMER', _plants: '0003',       _materialGroups: 'MG002', CreatedByUser: 'jane.smith', _isOverdue: false, _isUnack: false, ReleaseIsNotCompleted: false, _isFinallyInvoiced: true, PurchasingProcessingStatus: '' },
  ];

  test('search matches CompanyCode', () => {
    const result = filterRows(extRows, 'all', '2000');
    expect(result).toHaveLength(1);
    expect(result[0].PurchaseOrder).toBe('PO11');
  });

  test('search matches PurchasingGroup', () => {
    const result = filterRows(extRows, 'all', 'grp01');
    expect(result).toHaveLength(1);
    expect(result[0].PurchaseOrder).toBe('PO10');
  });

  test('search matches PurchasingOrganization', () => {
    const result = filterRows(extRows, 'all', 'amer');
    expect(result).toHaveLength(1);
    expect(result[0].PurchaseOrder).toBe('PO11');
  });

  test('search matches _plants', () => {
    const result = filterRows(extRows, 'all', '0003');
    expect(result).toHaveLength(1);
    expect(result[0].PurchaseOrder).toBe('PO11');
  });

  test('search matches _materialGroups', () => {
    const result = filterRows(extRows, 'all', 'mg001');
    expect(result).toHaveLength(1);
    expect(result[0].PurchaseOrder).toBe('PO10');
  });

  test('search matches CreatedByUser', () => {
    const result = filterRows(extRows, 'all', 'jane.smith');
    expect(result).toHaveLength(1);
    expect(result[0].PurchaseOrder).toBe('PO11');
  });

  test('search is case-insensitive across all extended fields', () => {
    expect(filterRows(extRows, 'all', 'ACME')).toHaveLength(1);
    expect(filterRows(extRows, 'all', 'EURP')).toHaveLength(1);
    expect(filterRows(extRows, 'all', 'JOHN.DOE')).toHaveLength(1);
  });

  test('search returning no matches gives empty array', () => {
    expect(filterRows(extRows, 'all', 'nonexistent-xyz')).toHaveLength(0);
  });

  test('search matches _requestors', () => {
    const withReq = [
      { ...extRows[0], _requestors: 'alice.jones' },
      { ...extRows[1], _requestors: 'bob.smith' },
    ];
    const result = filterRows(withReq, 'all', 'alice');
    expect(result).toHaveLength(1);
    expect(result[0].PurchaseOrder).toBe('PO10');
  });

  test('search matches _requestors case-insensitively', () => {
    const withReq = [
      { ...extRows[0], _requestors: 'Alice.Jones' },
    ];
    expect(filterRows(withReq, 'all', 'ALICE.JONES')).toHaveLength(1);
  });
});
