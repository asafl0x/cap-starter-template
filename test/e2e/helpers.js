'use strict';
/**
 * Shared helpers and API mock data for Playwright E2E tests.
 * All backend routes are intercepted — no real S/4HANA connection needed.
 */

const APP_PATH = '/app/spendlens/';

// ── Mock payloads ─────────────────────────────────────────────────────────────

const MOCK_SYSTEM_INFO = {
  value: {
    status: 'connected', destinationName: 'S4D_TEST', sapClient: '100',
    requestCountToday: 42, requestCountSession: 12, responseTimeMs: 180,
    lastChecked: new Date().toISOString(), authMode: 'basic'
  }
};

const MOCK_KPI = {
  value: {
    totalNetAmount: 4_500_000, openPOValue: 1_200_000, overduePOCount: 3,
    totalPOCount: 87, pendingReleaseCount: 5, unacknowledgedCount: 2,
    blockedCount: 1, invoiceExposure: 850_000, avgPOValue: 51_724,
    cashDiscount: 12_000, currency: 'EUR'
  }
};

const MOCK_TREND = {
  value: [
    { year: 2025, month: 1, label: 'Jan 2025', netAmount: 320_000, poCount: 8 },
    { year: 2025, month: 2, label: 'Feb 2025', netAmount: 415_000, poCount: 10 },
    { year: 2025, month: 3, label: 'Mar 2025', netAmount: 280_000, poCount: 7 },
    { year: 2025, month: 4, label: 'Apr 2025', netAmount: 510_000, poCount: 13 },
    { year: 2025, month: 5, label: 'May 2025', netAmount: 390_000, poCount: 9 },
  ]
};

const MOCK_TOP_SUPPLIERS = {
  value: [
    { supplier: '0001001234', supplierName: 'Acme Corp GmbH',    netAmount: 1_200_000, share: 26.7, sharePercent: 26.7, currency: 'EUR' },
    { supplier: '0001001235', supplierName: 'Beta Solutions AG', netAmount:   890_000, share: 19.8, sharePercent: 19.8, currency: 'EUR' },
    { supplier: '0001001236', supplierName: 'Gamma Tech Ltd',    netAmount:   650_000, share: 14.4, sharePercent: 14.4, currency: 'EUR' },
  ]
};

const MOCK_FILTER_VALUES = {
  value: {
    companyCodes: ['1000', '2000'],
    plants: ['P001', 'P002'],
    purchasingOrgs: ['EURO'],
    purchasingGroups: ['001', '002'],
    materialGroups: ['MG01'],
    purchaseOrderTypes: ['NB'],
    suppliers: [
      { id: '0001001234', name: 'Acme Corp GmbH' },
      { id: '0001001235', name: 'Beta Solutions AG' },
    ],
    requestors: []
  }
};

const MOCK_DIM = {
  value: [
    { dimensionValue: '1000', dimensionLabel: '1000', netAmount: 3_000_000, poCount: 60 },
    { dimensionValue: '2000', dimensionLabel: '2000', netAmount: 1_500_000, poCount: 27 },
  ]
};

const MOCK_PO_ROWS = {
  value: JSON.stringify([
    {
      PurchaseOrder: '4500000001', PurchaseOrderDate: '2025-03-15', CreationDate: '2025-03-15',
      Supplier: '0001001234', CompanyCode: '1000', PurchasingGroup: '001',
      ReleaseIsNotCompleted: false, PurchasingProcessingStatus: '',
      NetPaymentDays: 30, CreatedByUser: 'USER1',
      _supplierName: 'Acme Corp GmbH', _SupplierAddress: { OrganizationName1: 'Acme Corp GmbH', StreetName: 'Main St 1', PostalCode: '10115', CityName: 'Berlin', Country: 'DE' },
      _netAmount: 120_000, _currency: 'EUR',
      _isFinallyInvoiced: false, _isCompletelyDelivered: false,
      _isUnack: false, _isOverdue: false,
      _grlcDate: '2025-12-31', _plants: 'P001', _materialGroups: 'MG01',
      _description: 'Office Equipment Q1'
    },
    {
      PurchaseOrder: '4500000002', PurchaseOrderDate: '2025-04-01', CreationDate: '2025-04-01',
      Supplier: '0001001235', CompanyCode: '1000', PurchasingGroup: '002',
      ReleaseIsNotCompleted: true, PurchasingProcessingStatus: '',
      NetPaymentDays: 14, CreatedByUser: 'USER2',
      _supplierName: 'Beta Solutions AG', _SupplierAddress: null,
      _netAmount: 85_000, _currency: 'EUR',
      _isFinallyInvoiced: false, _isCompletelyDelivered: false,
      _isUnack: true, _isOverdue: true,
      _grlcDate: '2025-01-15', _plants: 'P002', _materialGroups: 'MG01',
      _description: 'Consulting Services'
    }
  ])
};

const MOCK_ALERTS = { value: [] };
const MOCK_ALERT_HISTORY = { value: [] };
const MOCK_CONFIG = {
  value: [{
    configKey: 'main', destinationName: 'S4D_TEST',
    authMode: 'basic', sapClient: '', systemAlias: ''
  }]
};

// ── Setup function ────────────────────────────────────────────────────────────

/**
 * Call in beforeEach to intercept all backend API routes.
 * @param {import('@playwright/test').Page} page
 */
async function mockApis(page) {
  const json = (data) => ({
    status: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });

  await page.route('**/spend/SystemInfo()**',          r => r.fulfill(json(MOCK_SYSTEM_INFO)));
  await page.route('**/spend/KpiSummary(**',           r => r.fulfill(json(MOCK_KPI)));
  await page.route('**/spend/SpendTrend(**',           r => r.fulfill(json(MOCK_TREND)));
  await page.route('**/spend/TopSuppliers(**',         r => r.fulfill(json(MOCK_TOP_SUPPLIERS)));
  await page.route('**/spend/SpendByDimension(**',     r => r.fulfill(json(MOCK_DIM)));
  await page.route('**/spend/FilterValues(**',         r => r.fulfill(json(MOCK_FILTER_VALUES)));
  await page.route('**/spend/POMonitorRows(**',        r => r.fulfill(json(MOCK_PO_ROWS)));
  await page.route('**/spend/ExportPOItems(**',        r => r.fulfill({ status: 200, body: 'PO,Date\n4500000001,2025-03-15' }));
  await page.route('**/alerts/Alerts**',               r => r.fulfill(json(MOCK_ALERTS)));
  await page.route('**/alerts/AlertHistory**',         r => r.fulfill(json(MOCK_ALERT_HISTORY)));
  await page.route('**/config/Config**',               r => r.fulfill(json(MOCK_CONFIG)));
  await page.route('**/config/ListDestinations**',     r => r.fulfill(json({ value: ['S4D_TEST'] })));
  await page.route('**/alerts/EvaluateAlerts**',       r => r.fulfill(json({ value: {} })));
}

/**
 * Navigate to the app, mock APIs, and wait for SAPUI5 bootstrap.
 * @param {import('@playwright/test').Page} page
 * @param {string} hash  e.g. '#dashboard'
 */
async function goto(page, hash) {
  await mockApis(page);
  await page.goto(`${APP_PATH}${hash ? '#' + hash : ''}`, { waitUntil: 'domcontentloaded' });
  // Each test's loadXxx() helper waits for its own view selector — no extra wait needed here.
}

module.exports = { goto, mockApis, APP_PATH, MOCK_KPI, MOCK_TOP_SUPPLIERS, MOCK_PO_ROWS };
