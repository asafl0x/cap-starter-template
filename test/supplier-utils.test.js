'use strict';
/**
 * Unit tests for app/spendlens/webapp/lib/SupplierUtils.js
 * Tests: buildProfile, formatAddress
 */
const { buildProfile, formatAddress } = require('../app/spendlens/webapp/lib/SupplierUtils');

// ── buildProfile ──────────────────────────────────────────────────────────────

describe('buildProfile', () => {
  const DATE_FROM = '2024-01-01';
  const DATE_TO   = '2024-12-31';

  function kpi(overrides) {
    return { totalNetAmount: 1_200_000, totalPOCount: 24, overduePOCount: 2, ...overrides };
  }

  function poRow(date) {
    return { PurchaseOrderDate: date };
  }

  test('avgValuePerYear matches spend / years', () => {
    const profile = buildProfile(kpi(), [], DATE_FROM, DATE_TO);
    // ~1 year => 1_200_000 / ~1 year ≈ 1_200_000 (exact day count varies)
    expect(profile.avgValuePerYear).toBeGreaterThan(1_100_000);
    expect(profile.avgValuePerYear).toBeLessThan(1_300_000);
  });

  test('ordersPerYear matches count / years', () => {
    const profile = buildProfile(kpi(), [], DATE_FROM, DATE_TO);
    expect(profile.ordersPerYear).toBeCloseTo(24, 0);
  });

  test('firstPOInPeriod is the earliest PO date', () => {
    const pos = [poRow('2024-03-15'), poRow('2024-01-10'), poRow('2024-06-01')];
    const profile = buildProfile(kpi(), pos, DATE_FROM, DATE_TO);
    expect(profile.firstPOInPeriod).toBe('2024-01-10');
  });

  test('lastPOInPeriod is the latest PO date', () => {
    const pos = [poRow('2024-03-15'), poRow('2024-01-10'), poRow('2024-11-30')];
    const profile = buildProfile(kpi(), pos, DATE_FROM, DATE_TO);
    expect(profile.lastPOInPeriod).toBe('2024-11-30');
  });

  test('firstPOInPeriod and lastPOInPeriod are null when no PO rows', () => {
    const profile = buildProfile(kpi(), [], DATE_FROM, DATE_TO);
    expect(profile.firstPOInPeriod).toBeNull();
    expect(profile.lastPOInPeriod).toBeNull();
  });

  test('PO rows without date fields are skipped', () => {
    const pos = [{ PurchaseOrderDate: '' }, { PurchaseOrderDate: null }, { PurchaseOrderDate: '2024-05-01' }];
    const profile = buildProfile(kpi(), pos, DATE_FROM, DATE_TO);
    expect(profile.firstPOInPeriod).toBe('2024-05-01');
    expect(profile.lastPOInPeriod).toBe('2024-05-01');
  });

  test('uses CreationDate when PurchaseOrderDate is absent', () => {
    const pos = [{ CreationDate: '2024-07-01' }];
    const profile = buildProfile(kpi(), pos, DATE_FROM, DATE_TO);
    expect(profile.firstPOInPeriod).toBe('2024-07-01');
  });

  test('onTimeDeliveryPct is 100 when no overdue POs', () => {
    const profile = buildProfile(kpi({ overduePOCount: 0 }), [], DATE_FROM, DATE_TO);
    expect(profile.onTimeDeliveryPct).toBe(100);
  });

  test('onTimeDeliveryPct reflects overdue ratio', () => {
    const profile = buildProfile(kpi({ totalPOCount: 10, overduePOCount: 2 }), [], DATE_FROM, DATE_TO);
    expect(profile.onTimeDeliveryPct).toBe(80);
  });

  test('onTimeDeliveryPct is null when poCount is 0', () => {
    const profile = buildProfile(kpi({ totalPOCount: 0 }), [], DATE_FROM, DATE_TO);
    expect(profile.onTimeDeliveryPct).toBeNull();
  });

  test('very short date range still returns positive avgValuePerYear (min 1/12 year)', () => {
    const profile = buildProfile(kpi({ totalNetAmount: 100_000 }), [], '2024-06-01', '2024-06-02');
    expect(profile.avgValuePerYear).toBeGreaterThan(0);
    expect(Number.isFinite(profile.avgValuePerYear)).toBe(true);
  });

  test('zero spend yields zero avgValuePerYear and ordersPerYear', () => {
    const profile = buildProfile(kpi({ totalNetAmount: 0, totalPOCount: 0 }), [], DATE_FROM, DATE_TO);
    expect(profile.avgValuePerYear).toBe(0);
    expect(profile.ordersPerYear).toBe(0);
  });
});

// ── formatAddress ─────────────────────────────────────────────────────────────

describe('formatAddress', () => {
  test('returns empty string for null input', () => {
    expect(formatAddress(null)).toBe('');
  });

  test('returns empty string for undefined input', () => {
    expect(formatAddress(undefined)).toBe('');
  });

  test('full address includes all fields joined with <br>', () => {
    const addr = { StreetName: 'Main St 1', PostalCode: '12345', CityName: 'Berlin', Country: 'DE' };
    const r = formatAddress(addr);
    expect(r).toContain('Main St 1');
    expect(r).toContain('12345 Berlin');
    expect(r).toContain('DE');
    expect(r).toContain('<br>');
  });

  test('omits missing StreetName gracefully', () => {
    const addr = { PostalCode: '10115', CityName: 'Berlin', Country: 'DE' };
    const r = formatAddress(addr);
    expect(r).not.toContain('undefined');
    expect(r).toContain('10115 Berlin');
  });

  test('omits empty Country gracefully', () => {
    const addr = { StreetName: 'Oak Ave', PostalCode: '90210', CityName: 'Beverly Hills', Country: '' };
    const r = formatAddress(addr);
    expect(r).not.toContain('<br>DE');
    expect(r).toContain('Oak Ave');
  });

  test('handles address with only Country', () => {
    const r = formatAddress({ Country: 'US' });
    expect(r).toBe('US');
  });

  test('handles completely empty address object', () => {
    expect(formatAddress({})).toBe('');
  });

  test('city line combines PostalCode and CityName with a space', () => {
    const addr = { PostalCode: '80331', CityName: 'München' };
    const r = formatAddress(addr);
    expect(r).toContain('80331 München');
  });
});
