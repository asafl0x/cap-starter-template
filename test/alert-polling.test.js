/**
 * Tests for alert auto-refresh polling interval computation
 * and visual limit / warnAt logic.
 */

// ── Metric key mapping (mirrors alert-service.js METRIC_FIELD) ──────────────
const METRIC_FIELD = {
  totalNetAmount:          'totalNetAmount',
  openPOValue:             'openPOValue',
  pendingReleaseValue:     'pendingReleaseValue',
  outstandingInvoiceValue: 'outstandingInvoiceValue',
  overduePOCount:          'overduePOCount',
  pendingReleaseCount:     'pendingReleaseCount',
};

describe('Alert metric key mapping', () => {
  test.each(Object.keys(METRIC_FIELD))('metric key "%s" maps to a KpiSummary field', key => {
    expect(typeof METRIC_FIELD[key]).toBe('string');
    expect(METRIC_FIELD[key].length).toBeGreaterThan(0);
  });

  test('returns undefined for unknown metric', () => {
    expect(METRIC_FIELD['NetAmount']).toBeUndefined();    // old PascalCase keys must not exist
    expect(METRIC_FIELD['OpenPOValue']).toBeUndefined();
  });
});

describe('warnAt clamping', () => {
  function clampWarnAt(raw) {
    return Math.max(1, Math.min(100, isNaN(raw) ? 80 : raw));
  }
  test('defaults to 80 when NaN', () => expect(clampWarnAt(NaN)).toBe(80));
  test('clamps to 1 minimum',     () => expect(clampWarnAt(-5)).toBe(1));
  test('clamps to 100 maximum',   () => expect(clampWarnAt(120)).toBe(100));
  test('passes through 80',       () => expect(clampWarnAt(80)).toBe(80));
});

describe('Limit progress bar classification', () => {
  function fillCls(actual, threshold, warnAt = 80) {
    const pct = (actual / threshold) * 100;
    return pct >= 100 ? 'sl-limit-exceeded' : pct >= warnAt ? 'sl-limit-warn' : 'sl-limit-ok';
  }
  test('below warnAt → ok',       () => expect(fillCls(500, 1000)).toBe('sl-limit-ok'));
  test('at warnAt → warn',        () => expect(fillCls(800, 1000)).toBe('sl-limit-warn'));
  test('above warnAt → warn',     () => expect(fillCls(900, 1000)).toBe('sl-limit-warn'));
  test('at threshold → exceeded', () => expect(fillCls(1000, 1000)).toBe('sl-limit-exceeded'));
  test('above threshold → exceeded', () => expect(fillCls(1200, 1000)).toBe('sl-limit-exceeded'));
  test('custom warnAt 50',        () => expect(fillCls(600, 1000, 50)).toBe('sl-limit-warn'));
});

// ── Polling interval computation ─────────────────────────────────────────────
function computeMinInterval(alerts) {
  const minInterval = alerts
    .filter(a => a.isActive && a.refreshIntervalMinutes > 0)
    .reduce((min, a) => Math.min(min, a.refreshIntervalMinutes), Infinity);
  return isFinite(minInterval) ? minInterval : null;
}

describe('Alert polling interval computation', () => {
  test('no active alerts → null (no polling)', () => {
    expect(computeMinInterval([])).toBeNull();
  });

  test('all alerts inactive → null', () => {
    const alerts = [
      { isActive: false, refreshIntervalMinutes: 15 },
      { isActive: false, refreshIntervalMinutes: 30 }
    ];
    expect(computeMinInterval(alerts)).toBeNull();
  });

  test('active alert with 0 interval → null (disabled)', () => {
    const alerts = [{ isActive: true, refreshIntervalMinutes: 0 }];
    expect(computeMinInterval(alerts)).toBeNull();
  });

  test('single active alert with interval → returns that interval', () => {
    const alerts = [{ isActive: true, refreshIntervalMinutes: 30 }];
    expect(computeMinInterval(alerts)).toBe(30);
  });

  test('multiple active alerts → minimum interval wins', () => {
    const alerts = [
      { isActive: true, refreshIntervalMinutes: 60 },
      { isActive: true, refreshIntervalMinutes: 15 },
      { isActive: true, refreshIntervalMinutes: 30 }
    ];
    expect(computeMinInterval(alerts)).toBe(15);
  });

  test('mix of active and inactive → only active considered', () => {
    const alerts = [
      { isActive: false, refreshIntervalMinutes: 5 },  // inactive, ignored
      { isActive: true,  refreshIntervalMinutes: 45 },
      { isActive: true,  refreshIntervalMinutes: 0 },  // disabled, ignored
    ];
    expect(computeMinInterval(alerts)).toBe(45);
  });

  test('interval enforcement: values < 15 clamped to 15 at save time', () => {
    // The UI enforces min 15 at save: Math.max(15, intervalRaw)
    const intervalRaw = 5;
    const saved = intervalRaw > 0 ? Math.max(15, intervalRaw) : 0;
    expect(saved).toBe(15);
  });

  test('zero input stays 0 (disabled)', () => {
    const intervalRaw = 0;
    const saved = intervalRaw > 0 ? Math.max(15, intervalRaw) : 0;
    expect(saved).toBe(0);
  });
});
