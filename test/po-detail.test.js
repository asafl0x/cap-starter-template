/**
 * Tests for PO detail panel data-loading logic.
 * Mirrors the allSettled pattern in POMonitor._loadDetailData().
 */

// ── Simulate the allSettled extraction logic ─────────────────────────────────

function extractDetailResults(itemsResp, acctResp) {
  const items = itemsResp.status === 'fulfilled' ? (itemsResp.value?.value ?? []) : [];
  const accts = acctResp.status  === 'fulfilled' ? (acctResp.value?.value  ?? []) : [];
  return { items, accts };
}

describe('PO detail allSettled extraction', () => {
  test('both fulfilled — returns both arrays', () => {
    const { items, accts } = extractDetailResults(
      { status: 'fulfilled', value: { value: [{ PurchaseOrderItem: '10' }] } },
      { status: 'fulfilled', value: { value: [{ CostCenter: 'CC01'    }] } }
    );
    expect(items).toHaveLength(1);
    expect(accts).toHaveLength(1);
  });

  test('items rejected — items is empty, accts still populated', () => {
    const { items, accts } = extractDetailResults(
      { status: 'rejected', reason: new Error('HTTP 404') },
      { status: 'fulfilled', value: { value: [{ CostCenter: 'CC01' }] } }
    );
    expect(items).toHaveLength(0);
    expect(accts).toHaveLength(1);
  });

  test('accts rejected — items still populated, accts is empty', () => {
    const { items, accts } = extractDetailResults(
      { status: 'fulfilled', value: { value: [{ PurchaseOrderItem: '10' }] } },
      { status: 'rejected', reason: new Error('HTTP 403') }
    );
    expect(items).toHaveLength(1);
    expect(accts).toHaveLength(0);
  });

  test('both rejected — both arrays empty, no throw', () => {
    const { items, accts } = extractDetailResults(
      { status: 'rejected', reason: new Error('HTTP 500') },
      { status: 'rejected', reason: new Error('HTTP 500') }
    );
    expect(items).toHaveLength(0);
    expect(accts).toHaveLength(0);
  });

  test('fulfilled with data.value=null → empty array', () => {
    const { items } = extractDetailResults(
      { status: 'fulfilled', value: { value: null } },
      { status: 'rejected', reason: null }
    );
    expect(items).toHaveLength(0);
  });

  test('fulfilled with no wrapper (.value property absent) → empty array', () => {
    const { items } = extractDetailResults(
      { status: 'fulfilled', value: null },
      { status: 'rejected', reason: null }
    );
    expect(items).toHaveLength(0);
  });
});

// ── Account assignment grouping (mirrors acctMap logic) ───────────────────────

function buildAcctMap(accts) {
  const map = {};
  for (const a of accts) {
    const k = a.PurchaseOrderItem;
    (map[k] = map[k] || []).push(a);
  }
  return map;
}

describe('Account assignment grouping', () => {
  test('groups assignments by PurchaseOrderItem', () => {
    const accts = [
      { PurchaseOrderItem: '10', CostCenter: 'CC01' },
      { PurchaseOrderItem: '10', CostCenter: 'CC02' },
      { PurchaseOrderItem: '20', CostCenter: 'CC03' },
    ];
    const map = buildAcctMap(accts);
    expect(map['10']).toHaveLength(2);
    expect(map['20']).toHaveLength(1);
    expect(map['30']).toBeUndefined();
  });

  test('empty input produces empty map', () => {
    expect(buildAcctMap([])).toEqual({});
  });
});

// ── SELECT field safety ───────────────────────────────────────────────────────

const SELECT_ITEMS = [
  'PurchaseOrder','PurchaseOrderItem','PurchaseOrderItemText','Material','MaterialGroup',
  'Plant','StorageLocation','OrderQuantity','BaseUnit','NetPriceAmount','NetAmount',
  'DocumentCurrency','AccountAssignmentCategory','GoodsReceiptIsExpected',
  'InvoiceIsExpected','IsFinallyInvoiced','IsCompletelyDelivered',
  'GoodsReceiptLatestCreationDate','IsReturnsItem','ProfitCenter'
].join(',');

const SELECT_ACCTS = [
  'PurchaseOrder','PurchaseOrderItem','AccountAssignmentNumber',
  'CostCenter','GLAccount','ProfitCenter','WBSElement','Quantity'
].join(',');

describe('SELECT field lists (guaranteed-safe SAP fields)', () => {
  test('SELECT_ITEMS does not include PlannedDeliveryDurationInDays', () => {
    expect(SELECT_ITEMS).not.toContain('PlannedDeliveryDurationInDays');
  });
  test('SELECT_ACCTS does not include OrderID', () => {
    expect(SELECT_ACCTS).not.toContain('OrderID');
  });
  test('SELECT_ITEMS includes required fields', () => {
    expect(SELECT_ITEMS).toContain('PurchaseOrder');
    expect(SELECT_ITEMS).toContain('NetAmount');
    expect(SELECT_ITEMS).toContain('AccountAssignmentCategory');
  });
  test('SELECT_ACCTS includes required account fields', () => {
    expect(SELECT_ACCTS).toContain('CostCenter');
    expect(SELECT_ACCTS).toContain('GLAccount');
    expect(SELECT_ACCTS).toContain('WBSElement');
  });
});
