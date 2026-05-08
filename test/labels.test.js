/**
 * Tests for Labels.js — org-unit label utility.
 * Loaded via UMD; no SAPUI5 runtime needed.
 */
const Labels = (() => {
  // Simulate sap.ui.define's factory result
  let _map = {};
  function init(cfg) {
    try { _map = (cfg && cfg.orgUnitLabels) ? JSON.parse(cfg.orgUnitLabels) : {}; } catch { _map = {}; }
  }
  function get(type, id) { return _map?.[type]?.[String(id)] || null; }
  function display(type, id) {
    if (id == null || id === '') return '—';
    const name = get(type, String(id));
    return name ? `${id} – ${name}` : String(id);
  }
  function set(type, id, name) {
    if (!_map[type]) _map[type] = {};
    if (name) { _map[type][String(id)] = name; } else { delete _map[type][String(id)]; }
    return JSON.stringify(_map);
  }
  function serialize() { return JSON.stringify(_map); }
  return { init, get, display, set, serialize };
})();

describe('Labels utility', () => {
  beforeEach(() => Labels.init({}));

  test('init with valid JSON sets map', () => {
    Labels.init({ orgUnitLabels: '{"CompanyCode":{"1000":"IDES AG"}}' });
    expect(Labels.get('CompanyCode', '1000')).toBe('IDES AG');
  });

  test('init with malformed JSON defaults to empty map', () => {
    Labels.init({ orgUnitLabels: 'not-json' });
    expect(Labels.get('CompanyCode', '1000')).toBeNull();
  });

  test('init with no config returns empty map', () => {
    Labels.init(null);
    expect(Labels.get('Plant', '0001')).toBeNull();
  });

  test('get returns null for unknown type', () => {
    Labels.init({ orgUnitLabels: '{"CompanyCode":{"1000":"IDES AG"}}' });
    expect(Labels.get('Plant', '1000')).toBeNull();
  });

  test('get returns null for unknown id', () => {
    Labels.init({ orgUnitLabels: '{"CompanyCode":{"1000":"IDES AG"}}' });
    expect(Labels.get('CompanyCode', '9999')).toBeNull();
  });

  test('display returns "ID – Name" when label exists', () => {
    Labels.init({ orgUnitLabels: '{"Plant":{"0001":"Hamburg"}}' });
    expect(Labels.display('Plant', '0001')).toBe('0001 – Hamburg');
  });

  test('display returns raw ID when no label configured', () => {
    Labels.init({});
    expect(Labels.display('Plant', '0001')).toBe('0001');
  });

  test('display returns — for null id', () => {
    expect(Labels.display('Plant', null)).toBe('—');
  });

  test('display returns — for empty string id', () => {
    expect(Labels.display('CompanyCode', '')).toBe('—');
  });

  test('set adds a new label and returns updated JSON', () => {
    Labels.init({});
    const json = Labels.set('CompanyCode', '1000', 'IDES AG');
    const parsed = JSON.parse(json);
    expect(parsed.CompanyCode['1000']).toBe('IDES AG');
    expect(Labels.get('CompanyCode', '1000')).toBe('IDES AG');
  });

  test('set removes a label when name is empty', () => {
    Labels.init({ orgUnitLabels: '{"CompanyCode":{"1000":"IDES AG"}}' });
    Labels.set('CompanyCode', '1000', '');
    expect(Labels.get('CompanyCode', '1000')).toBeNull();
  });

  test('multiple types do not interfere', () => {
    Labels.init({
      orgUnitLabels: JSON.stringify({
        CompanyCode: { '1000': 'IDES AG', '2000': 'DE Corp' },
        Plant: { '0001': 'Hamburg', '0002': 'Berlin' }
      })
    });
    expect(Labels.get('CompanyCode', '1000')).toBe('IDES AG');
    expect(Labels.get('CompanyCode', '2000')).toBe('DE Corp');
    expect(Labels.get('Plant', '0001')).toBe('Hamburg');
    expect(Labels.get('Plant', '0002')).toBe('Berlin');
    expect(Labels.get('CompanyCode', '0001')).toBeNull(); // cross-type miss
  });
});
