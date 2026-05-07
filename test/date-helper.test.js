'use strict';
/**
 * Unit tests for app/spendlens/webapp/lib/DateHelper.js (CJS export at bottom of file)
 *
 * Tests: resolve, priorPeriod, fmt
 */

// DateHelper.js starts with sap.ui.define() — mock the global before requiring.
// sap.ui.define calls the factory synchronously; the CJS export at the bottom
// of the file then sets module.exports, which is what we capture here.
global.sap = { ui: { define: (_deps, factory) => factory() } };

const DateHelper = require('../app/spendlens/webapp/lib/DateHelper');

function parseDate(s) { return new Date(s + 'T00:00:00'); }

// ── fmt ───────────────────────────────────────────────────────────────────

describe('fmt', () => {
  test('formats a date as YYYY-MM-DD', () => {
    expect(DateHelper.fmt(new Date(2025, 0, 1))).toBe('2025-01-01');
    expect(DateHelper.fmt(new Date(2025, 11, 31))).toBe('2025-12-31');
  });

  test('zero-pads single-digit months and days', () => {
    expect(DateHelper.fmt(new Date(2025, 2, 5))).toBe('2025-03-05');
  });
});

// ── resolve ───────────────────────────────────────────────────────────────

describe('resolve', () => {
  test('ROLLING90D spans exactly 90 days', () => {
    const { dateFrom, dateTo } = DateHelper.resolve('ROLLING90D');
    const from = parseDate(dateFrom);
    const to   = parseDate(dateTo);
    const days = Math.round((to - from) / 86400000) + 1;
    expect(days).toBe(90);
  });

  test('ROLLING90D dateTo is today', () => {
    const { dateTo } = DateHelper.resolve('ROLLING90D');
    const today = DateHelper.fmt(new Date());
    expect(dateTo).toBe(today);
  });

  test('MTD dateFrom is first day of current month', () => {
    const { dateFrom } = DateHelper.resolve('MTD');
    expect(dateFrom).toMatch(/^\d{4}-\d{2}-01$/);
  });

  test('MTD dateTo is today', () => {
    const { dateTo } = DateHelper.resolve('MTD');
    expect(dateTo).toBe(DateHelper.fmt(new Date()));
  });

  test('YTD dateFrom is Jan 1 of current year', () => {
    const { dateFrom } = DateHelper.resolve('YTD');
    const year = new Date().getFullYear();
    expect(dateFrom).toBe(`${year}-01-01`);
  });

  test('LY spans the full prior calendar year', () => {
    const { dateFrom, dateTo } = DateHelper.resolve('LY');
    const year = new Date().getFullYear() - 1;
    expect(dateFrom).toBe(`${year}-01-01`);
    expect(dateTo).toBe(`${year}-12-31`);
  });

  test('CUSTOM returns provided dates as-is', () => {
    const { dateFrom, dateTo } = DateHelper.resolve('CUSTOM', '2024-03-01', '2024-06-30');
    expect(dateFrom).toBe('2024-03-01');
    expect(dateTo).toBe('2024-06-30');
  });

  test('LM returns prior calendar month', () => {
    const { dateFrom, dateTo } = DateHelper.resolve('LM');
    const from = parseDate(dateFrom);
    const to   = parseDate(dateTo);
    expect(from.getDate()).toBe(1);
    expect(from.getMonth()).toBe(to.getMonth());   // same month
    // Last month ends on last day of that month
    const nextDay = new Date(to); nextDay.setDate(nextDay.getDate() + 1);
    expect(nextDay.getDate()).toBe(1);             // day after end = 1st of next month
  });

  test('QTD dateFrom is first day of current quarter', () => {
    const { dateFrom } = DateHelper.resolve('QTD');
    const m = parseDate(dateFrom).getMonth();      // 0-based
    expect([0, 3, 6, 9]).toContain(m);             // must be Jan, Apr, Jul, or Oct
    expect(dateFrom).toMatch(/^\d{4}-\d{2}-01$/);
  });

  test('LQ returns the complete prior quarter', () => {
    const { dateFrom, dateTo } = DateHelper.resolve('LQ');
    const from = parseDate(dateFrom);
    const to   = parseDate(dateTo);
    expect(from.getDate()).toBe(1);
    expect([0, 3, 6, 9]).toContain(from.getMonth());  // starts on first month of quarter
    expect([2, 5, 8, 11]).toContain(to.getMonth());   // ends on last month of quarter
  });
});

// ── priorPeriod ───────────────────────────────────────────────────────────

describe('priorPeriod', () => {
  test('prior period has same length as given range', () => {
    const { dateFrom: pFrom, dateTo: pTo } = DateHelper.priorPeriod('2025-04-01', '2025-04-30');
    const days = Math.round((parseDate(pTo) - parseDate(pFrom)) / 86400000);
    expect(days).toBe(29);  // 30-day window → 29 days difference (30 days span)
  });

  test('prior period ends one day before dateFrom', () => {
    const { dateTo: pTo } = DateHelper.priorPeriod('2025-04-01', '2025-04-30');
    expect(pTo).toBe('2025-03-31');
  });

  test('prior period for full year is prior year', () => {
    const { dateFrom: pFrom, dateTo: pTo } = DateHelper.priorPeriod('2024-01-01', '2024-12-31');
    // 2024 is a leap year (366 days), so prior span is also 366 days ending on 2023-12-31
    expect(pTo).toBe('2023-12-31');
    const from = parseDate(pFrom);
    expect(from.getFullYear()).toBe(2022);  // 366-day span starting from 2022-12-31 backwards
  });

  test('produces valid date strings in YYYY-MM-DD format', () => {
    const { dateFrom, dateTo } = DateHelper.priorPeriod('2025-01-01', '2025-03-31');
    expect(dateFrom).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(dateTo).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
