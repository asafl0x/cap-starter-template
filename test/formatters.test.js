'use strict';
/**
 * Unit tests for app/spendlens/webapp/lib/Formatters.js
 * Tests: currency, compact, number, percent, date, delta, deltaBadge, poStatusBadge, paymentTerms
 */

// Formatters.js uses sap.ui.define — capture the export via the mock
let Fmt;
global.sap = { ui: { define: (_deps, factory) => { Fmt = factory(); } } };
require('../app/spendlens/webapp/lib/Formatters');

// ── currency ──────────────────────────────────────────────────────────────────

describe('currency', () => {
  test('formats integer with currency code', () => {
    expect(Fmt.currency(1000, 'EUR')).toMatch(/1\.000/);
  });

  test('returns — for null', () => {
    expect(Fmt.currency(null, 'EUR')).toBe('—');
  });

  test('returns — for NaN', () => {
    expect(Fmt.currency(NaN, 'EUR')).toBe('—');
  });

  test('defaults to EUR when no currency given', () => {
    const r = Fmt.currency(500);
    expect(r === '—' || r.length > 0).toBe(true);
    // de-DE locale formats EUR as € symbol, not code
    expect(r).toMatch(/500|EUR|€/);
  });

  test('respects decimals parameter', () => {
    const r = Fmt.currency(1234.56, 'USD', 2);
    expect(r).toMatch(/1\.234,56|1,234\.56/);
  });
});

// ── compact ───────────────────────────────────────────────────────────────────

describe('compact', () => {
  test('returns — for null', () => {
    expect(Fmt.compact(null, 'EUR')).toBe('—');
  });

  test('formats billions with B suffix', () => {
    const r = Fmt.compact(1_500_000_000, 'EUR');
    expect(r).toContain('B');
    expect(r).toContain('1');
  });

  test('formats millions with M suffix', () => {
    const r = Fmt.compact(2_400_000, 'EUR');
    expect(r).toContain('M');
  });

  test('formats thousands with K suffix', () => {
    const r = Fmt.compact(75_000, 'USD');
    expect(r).toContain('K');
  });

  test('formats small values without suffix', () => {
    const r = Fmt.compact(500, 'EUR');
    expect(r).not.toMatch(/[BMK]/);
  });

  test('handles zero', () => {
    expect(Fmt.compact(0, 'EUR')).not.toBe('—');
  });
});

// ── number ────────────────────────────────────────────────────────────────────

describe('number', () => {
  test('formats integer without decimals by default', () => {
    const r = Fmt.number(1234);
    expect(r).toMatch(/1\.234|1,234/);
  });

  test('returns — for null', () => {
    expect(Fmt.number(null)).toBe('—');
  });

  test('returns — for NaN', () => {
    expect(Fmt.number(NaN)).toBe('—');
  });

  test('applies decimals parameter', () => {
    const r = Fmt.number(3.14159, 2);
    expect(r).toMatch(/3[.,]14/);
  });

  test('handles zero', () => {
    expect(Fmt.number(0)).toBe('0');
  });
});

// ── percent ───────────────────────────────────────────────────────────────────

describe('percent', () => {
  test('appends % suffix', () => {
    expect(Fmt.percent(42.5)).toContain('%');
  });

  test('defaults to 1 decimal place', () => {
    expect(Fmt.percent(33.333)).toBe('33.3 %');
  });

  test('respects custom decimals', () => {
    expect(Fmt.percent(50, 0)).toBe('50 %');
  });

  test('returns — for null', () => {
    expect(Fmt.percent(null)).toBe('—');
  });
});

// ── date ──────────────────────────────────────────────────────────────────────

describe('date', () => {
  test('returns — for empty string', () => {
    expect(Fmt.date('')).toBe('—');
  });

  test('returns — for null', () => {
    expect(Fmt.date(null)).toBe('—');
  });

  test('formats a valid ISO date string (locale-aware, de-DE fallback in Node)', () => {
    const r = Fmt.date('2025-06-15');
    // In Node.js navigator is absent → falls back to de-DE → 15.06.2025
    // In browser: follows navigator.language (de-DE: 15.06.2025, en-US: 06/15/2025)
    expect(r).toMatch(/15[./]06[./]2025|06\/15\/2025/);
  });

  test('returns input string for invalid dates', () => {
    expect(Fmt.date('not-a-date')).toBe('not-a-date');
  });
});

// ── delta ─────────────────────────────────────────────────────────────────────

describe('delta', () => {
  test('returns null when prior is null', () => {
    expect(Fmt.delta(100, null)).toBeNull();
  });

  test('returns null when prior is 0 (division guard)', () => {
    expect(Fmt.delta(100, 0)).toBeNull();
  });

  test('calculates positive growth correctly', () => {
    expect(Fmt.delta(150, 100)).toBeCloseTo(50);
  });

  test('calculates negative growth correctly', () => {
    expect(Fmt.delta(80, 100)).toBeCloseTo(-20);
  });

  test('returns null when current is null', () => {
    expect(Fmt.delta(null, 100)).toBeNull();
  });
});

// ── deltaBadge ────────────────────────────────────────────────────────────────

describe('deltaBadge', () => {
  test('returns empty string when prior is null', () => {
    expect(Fmt.deltaBadge(100, null)).toBe('');
  });

  test('returns empty string when prior is 0', () => {
    expect(Fmt.deltaBadge(100, 0)).toBe('');
  });

  test('returns up badge with sl-delta-up class for increase', () => {
    const r = Fmt.deltaBadge(150, 100, false);
    expect(r).toContain('sl-delta-up');
    expect(r).toContain('▲');
    expect(r).toContain('50.0 %');
  });

  test('returns down badge with sl-delta-down class for decrease', () => {
    const r = Fmt.deltaBadge(80, 100, false);
    expect(r).toContain('sl-delta-down');
    expect(r).toContain('▼');
    expect(r).toContain('20.0 %');
  });

  test('inverts colors when invertColors=true', () => {
    const up   = Fmt.deltaBadge(150, 100, true);
    const down = Fmt.deltaBadge(80,  100, true);
    expect(up).toContain('sl-delta-down');
    expect(down).toContain('sl-delta-up');
  });

  test('pp mode shows absolute point difference', () => {
    const r = Fmt.deltaBadge(75, 70, false, 'pp');
    expect(r).toContain('5.0 pp');
  });

  test('pp mode negative difference', () => {
    const r = Fmt.deltaBadge(60, 70, false, 'pp');
    expect(r).toContain('10.0 pp');
    expect(r).toContain('▼');
  });
});

// ── poStatusBadge ─────────────────────────────────────────────────────────────

describe('poStatusBadge', () => {
  test('blocked status takes highest priority', () => {
    const r = Fmt.poStatusBadge({ PurchasingProcessingStatus: 'B', ReleaseIsNotCompleted: true, IsCompletelyDelivered: true, IsFinallyInvoiced: true });
    expect(r.text).toBe('Blocked');
    expect(r.cls).toBe('sl-badge-error');
  });

  test('pending release takes priority over delivery/invoice states', () => {
    const r = Fmt.poStatusBadge({ ReleaseIsNotCompleted: true, IsCompletelyDelivered: true, IsFinallyInvoiced: true });
    expect(r.text).toBe('Pending Release');
    expect(r.cls).toBe('sl-badge-warning');
  });

  test('closed when both delivered and invoiced', () => {
    const r = Fmt.poStatusBadge({ ReleaseIsNotCompleted: false, IsCompletelyDelivered: true, IsFinallyInvoiced: true });
    expect(r.text).toBe('Closed');
    expect(r.cls).toBe('sl-badge-neutral');
  });

  test('delivered when only completely delivered', () => {
    const r = Fmt.poStatusBadge({ ReleaseIsNotCompleted: false, IsCompletelyDelivered: true, IsFinallyInvoiced: false });
    expect(r.text).toBe('Delivered');
    expect(r.cls).toBe('sl-badge-success');
  });

  test('invoiced when only finally invoiced', () => {
    const r = Fmt.poStatusBadge({ ReleaseIsNotCompleted: false, IsCompletelyDelivered: false, IsFinallyInvoiced: true });
    expect(r.text).toBe('Invoiced');
    expect(r.cls).toBe('sl-badge-info');
  });

  test('overdue when GRLC date is past and not delivered', () => {
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    const r = Fmt.poStatusBadge({
      ReleaseIsNotCompleted: false, IsCompletelyDelivered: false, IsFinallyInvoiced: false,
      GoodsReceiptLatestCreationDate: yesterday
    });
    expect(r.text).toBe('Overdue');
    expect(r.cls).toBe('sl-badge-error');
  });

  test('open for a PO with no special conditions', () => {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    const r = Fmt.poStatusBadge({
      ReleaseIsNotCompleted: false, IsCompletelyDelivered: false, IsFinallyInvoiced: false,
      GoodsReceiptLatestCreationDate: tomorrow
    });
    expect(r.text).toBe('Open');
  });
});

// ── paymentTerms ──────────────────────────────────────────────────────────────

describe('paymentTerms', () => {
  test('returns NET30 for 30', () => {
    expect(Fmt.paymentTerms(30)).toBe('NET30');
  });

  test('returns NET60 for 60', () => {
    expect(Fmt.paymentTerms(60)).toBe('NET60');
  });

  test('returns Immediate for 0', () => {
    expect(Fmt.paymentTerms(0)).toBe('Immediate');
  });

  test('returns — for null', () => {
    expect(Fmt.paymentTerms(null)).toBe('—');
  });

  test('returns — for empty string', () => {
    expect(Fmt.paymentTerms('')).toBe('—');
  });

  test('returns — for NaN string', () => {
    expect(Fmt.paymentTerms('abc')).toBe('—');
  });

  test('coerces string numbers', () => {
    expect(Fmt.paymentTerms('45')).toBe('NET45');
  });
});
