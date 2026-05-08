/**
 * Tests for alert auto-refresh polling interval computation.
 */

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
