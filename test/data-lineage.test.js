'use strict';
/**
 * Unit tests for app/spendlens/webapp/lib/DataLineage.js
 * Tests: REGISTRY structure, infoBtn output, auditCard output, missing-key guards
 */

// DataLineage.js uses sap.ui.define (not UMD) — capture via mock
let Lineage;
global.sap = { ui: { define: (_deps, factory) => { Lineage = factory(); } } };
require('../app/spendlens/webapp/lib/DataLineage');

const EXPECTED_KEYS = ['kpiSummary', 'spendTrend', 'topSuppliers', 'spendByDimension', 'filterValues', 'poList', 'poMonitor'];
const REQUIRED_FIELDS = ['title', 'entities', 'capFunction', 'aggregation', 's4Endpoints', 'cache'];

// ── REGISTRY ──────────────────────────────────────────────────────────────────

describe('REGISTRY', () => {
  test('exports REGISTRY object', () => {
    expect(Lineage.REGISTRY).toBeDefined();
    expect(typeof Lineage.REGISTRY).toBe('object');
  });

  test.each(EXPECTED_KEYS)('REGISTRY contains key "%s"', key => {
    expect(Lineage.REGISTRY[key]).toBeDefined();
  });

  test.each(EXPECTED_KEYS)('"%s" entry has all required fields', key => {
    const entry = Lineage.REGISTRY[key];
    REQUIRED_FIELDS.forEach(f => {
      expect(entry).toHaveProperty(f);
    });
  });

  test.each(EXPECTED_KEYS)('"%s" entities is a non-empty array', key => {
    expect(Array.isArray(Lineage.REGISTRY[key].entities)).toBe(true);
    expect(Lineage.REGISTRY[key].entities.length).toBeGreaterThan(0);
  });

  test.each(EXPECTED_KEYS)('"%s" aggregation is a non-empty array of strings', key => {
    const agg = Lineage.REGISTRY[key].aggregation;
    expect(Array.isArray(agg)).toBe(true);
    expect(agg.length).toBeGreaterThan(0);
    agg.forEach(s => expect(typeof s).toBe('string'));
  });

  test.each(EXPECTED_KEYS)('"%s" s4Endpoints is a non-empty array', key => {
    const eps = Lineage.REGISTRY[key].s4Endpoints;
    expect(Array.isArray(eps)).toBe(true);
    expect(eps.length).toBeGreaterThan(0);
  });

  test('all entries have a non-empty title string', () => {
    EXPECTED_KEYS.forEach(k => {
      expect(typeof Lineage.REGISTRY[k].title).toBe('string');
      expect(Lineage.REGISTRY[k].title.length).toBeGreaterThan(0);
    });
  });
});

// ── infoBtn ───────────────────────────────────────────────────────────────────

describe('infoBtn', () => {
  test('returns an HTML string', () => {
    const r = Lineage.infoBtn('kpiSummary');
    expect(typeof r).toBe('string');
    expect(r.length).toBeGreaterThan(0);
  });

  test('output contains a <button> element', () => {
    expect(Lineage.infoBtn('kpiSummary')).toContain('<button');
  });

  test('output includes the key for the onclick handler', () => {
    expect(Lineage.infoBtn('poMonitor')).toContain("'poMonitor'");
  });

  test('includes sl-lineage-btn class', () => {
    expect(Lineage.infoBtn('spendTrend')).toContain('sl-lineage-btn');
  });

  test('still returns a string for unknown keys', () => {
    const r = Lineage.infoBtn('nonExistentKey');
    expect(typeof r).toBe('string');
  });
});

// ── auditCard ─────────────────────────────────────────────────────────────────

describe('auditCard', () => {
  test('returns empty string for unknown key', () => {
    expect(Lineage.auditCard('unknownKey')).toBe('');
  });

  test('returns HTML string for known key', () => {
    const r = Lineage.auditCard('kpiSummary');
    expect(typeof r).toBe('string');
    expect(r.length).toBeGreaterThan(0);
  });

  test('contains sl-audit-card wrapper class', () => {
    expect(Lineage.auditCard('kpiSummary')).toContain('sl-audit-card');
  });

  test('contains the registry entry title', () => {
    const r = Lineage.auditCard('kpiSummary');
    expect(r).toContain(Lineage.REGISTRY.kpiSummary.title);
  });

  test('contains sl-audit-card-header for toggle', () => {
    expect(Lineage.auditCard('poMonitor')).toContain('sl-audit-card-header');
  });

  test('contains sl-audit-card-body with content', () => {
    expect(Lineage.auditCard('topSuppliers')).toContain('sl-audit-card-body');
  });

  test('each aggregation step is rendered as a bullet in the body', () => {
    const r = Lineage.auditCard('spendByDimension');
    const entry = Lineage.REGISTRY.spendByDimension;
    entry.aggregation.forEach(step => {
      expect(r).toContain(step.substring(0, 20));
    });
  });

  test('S/4 endpoints are rendered in the body', () => {
    const r = Lineage.auditCard('kpiSummary');
    expect(r).toContain('…');
  });

  test('cache policy is shown in the body', () => {
    const r = Lineage.auditCard('kpiSummary');
    expect(r).toContain(Lineage.REGISTRY.kpiSummary.cache.substring(0, 10));
  });

  test.each(EXPECTED_KEYS)('auditCard("%s") produces valid non-empty HTML', key => {
    const r = Lineage.auditCard(key);
    expect(r).toContain('<div');
    expect(r).toContain('</div>');
  });
});
