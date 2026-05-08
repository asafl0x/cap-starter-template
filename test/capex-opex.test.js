/**
 * Tests for CapEx/OpEx classification in _kpiSummary output.
 * Tests the pure classification logic extracted from spend-service.js.
 */

function classifyItems(items, capexCategories) {
  const capexSet = new Set((capexCategories || 'A,P,Q').split(',').map(s => s.trim()).filter(Boolean));
  let capexAmount = 0, opexAmount = 0;
  for (const r of items) {
    const net = Number(r.NetAmount || 0);
    const cat = r.AccountAssignmentCategory || '';
    if (capexSet.has(cat)) capexAmount += net;
    else opexAmount += net;
  }
  return { capexAmount, opexAmount };
}

describe('CapEx/OpEx classification', () => {
  const items = [
    { NetAmount: 10000, AccountAssignmentCategory: 'A' },   // CapEx (Asset)
    { NetAmount: 5000,  AccountAssignmentCategory: 'P' },   // CapEx (WBS)
    { NetAmount: 3000,  AccountAssignmentCategory: 'Q' },   // CapEx (Project)
    { NetAmount: 20000, AccountAssignmentCategory: 'K' },   // OpEx (Cost Center)
    { NetAmount: 8000,  AccountAssignmentCategory: 'F' },   // OpEx (Order)
    { NetAmount: 2000,  AccountAssignmentCategory: '' },    // OpEx (unassigned)
    { NetAmount: 1000,  AccountAssignmentCategory: undefined }, // OpEx (missing)
  ];

  test('default categories A,P,Q: capex = A+P+Q, opex = rest', () => {
    const { capexAmount, opexAmount } = classifyItems(items, 'A,P,Q');
    expect(capexAmount).toBe(18000);  // 10000+5000+3000
    expect(opexAmount).toBe(31000);   // 20000+8000+2000+1000
  });

  test('capex + opex equals totalNet', () => {
    const { capexAmount, opexAmount } = classifyItems(items, 'A,P,Q');
    const totalNet = items.reduce((s, r) => s + Number(r.NetAmount || 0), 0);
    expect(capexAmount + opexAmount).toBe(totalNet);
  });

  test('custom categories: only A is CapEx', () => {
    const { capexAmount, opexAmount } = classifyItems(items, 'A');
    expect(capexAmount).toBe(10000);
    expect(opexAmount).toBe(39000);
  });

  test('empty string falls back to default A,P,Q (safe default behavior)', () => {
    // Empty capexCategories falls back to 'A,P,Q' — intentional to avoid accidental all-OpEx classification
    const { capexAmount, opexAmount } = classifyItems(items, '');
    expect(capexAmount).toBe(18000); // A+P+Q as per default
    expect(opexAmount).toBe(31000);
  });

  test('all items CapEx when all categories listed', () => {
    const singleItem = [{ NetAmount: 5000, AccountAssignmentCategory: 'K' }];
    const { capexAmount, opexAmount } = classifyItems(singleItem, 'K');
    expect(capexAmount).toBe(5000);
    expect(opexAmount).toBe(0);
  });

  test('items with no NetAmount contribute 0', () => {
    const sparse = [
      { AccountAssignmentCategory: 'A' },
      { NetAmount: null, AccountAssignmentCategory: 'P' },
      { NetAmount: 1000, AccountAssignmentCategory: 'K' }
    ];
    const { capexAmount, opexAmount } = classifyItems(sparse, 'A,P');
    expect(capexAmount).toBe(0);
    expect(opexAmount).toBe(1000);
  });

  test('categories with spaces are trimmed', () => {
    const { capexAmount } = classifyItems(
      [{ NetAmount: 500, AccountAssignmentCategory: 'A' }],
      ' A , P , Q '
    );
    expect(capexAmount).toBe(500);
  });

  test('empty items array yields 0/0', () => {
    const { capexAmount, opexAmount } = classifyItems([], 'A,P,Q');
    expect(capexAmount).toBe(0);
    expect(opexAmount).toBe(0);
  });
});

describe('CapExOpEx SpendByDimension virtual dimension', () => {
  function spendByCapExOpEx(items, capexCategories) {
    const capexSet = new Set((capexCategories || 'A,P,Q').split(',').map(s => s.trim()).filter(Boolean));
    const groups = {
      CapEx: { netAmount: 0, pos: new Set() },
      OpEx:  { netAmount: 0, pos: new Set() }
    };
    for (const it of items) {
      const cat = it.AccountAssignmentCategory || '';
      const key = capexSet.has(cat) ? 'CapEx' : 'OpEx';
      groups[key].netAmount += Number(it.NetAmount || 0);
      groups[key].pos.add(it.PurchaseOrder);
    }
    return Object.entries(groups).map(([k, v]) => ({
      dimensionValue: k, dimensionLabel: k,
      netAmount: v.netAmount, poCount: v.pos.size
    }));
  }

  test('returns two rows: CapEx and OpEx', () => {
    const items = [
      { PurchaseOrder: 'PO1', NetAmount: 1000, AccountAssignmentCategory: 'A' },
      { PurchaseOrder: 'PO2', NetAmount: 2000, AccountAssignmentCategory: 'K' },
      { PurchaseOrder: 'PO3', NetAmount: 3000, AccountAssignmentCategory: 'P' }
    ];
    const rows = spendByCapExOpEx(items, 'A,P,Q');
    const capex = rows.find(r => r.dimensionValue === 'CapEx');
    const opex  = rows.find(r => r.dimensionValue === 'OpEx');
    expect(capex.netAmount).toBe(4000); // PO1(A) + PO3(P)
    expect(opex.netAmount).toBe(2000);  // PO2(K)
    expect(capex.poCount).toBe(2);
    expect(opex.poCount).toBe(1);
  });

  test('poCount counts distinct POs (not items)', () => {
    const items = [
      { PurchaseOrder: 'PO1', NetAmount: 1000, AccountAssignmentCategory: 'A' },
      { PurchaseOrder: 'PO1', NetAmount:  500, AccountAssignmentCategory: 'A' }, // same PO
    ];
    const rows = spendByCapExOpEx(items, 'A');
    const capex = rows.find(r => r.dimensionValue === 'CapEx');
    expect(capex.poCount).toBe(1);
    expect(capex.netAmount).toBe(1500);
  });
});
