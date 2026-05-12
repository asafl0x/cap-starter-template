// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
sap.ui.define([], function () {
  'use strict';

  let _map = {};
  let _capexSet = new Set(['A', 'P', 'Q']); // SAP default; overridden by config

  /**
   * Initialise from the AppConfig record returned by Api.getConfig().
   * orgUnitLabels is a JSON string: { "CompanyCode": {"1000":"IDES AG"}, "Plant": {}, ... }
   */
  function init(cfg) {
    try {
      _map = (cfg && cfg.orgUnitLabels) ? JSON.parse(cfg.orgUnitLabels) : {};
    } catch {
      _map = {};
    }
    if (cfg && cfg.capexCategories) {
      _capexSet = new Set(cfg.capexCategories.split(',').map(s => s.trim()).filter(Boolean));
    }
  }

  /**
   * Classify an AccountAssignmentCategory as 'CapEx' or 'OpEx'.
   * Returns null when no category is provided.
   */
  function classifySpend(category) {
    if (category == null || category === '') return null;
    return _capexSet.has(String(category).trim()) ? 'CapEx' : 'OpEx';
  }

  /** Return the configured label for a given dimension type + ID, or null if not configured. */
  function get(type, id) {
    return _map?.[type]?.[String(id)] || null;
  }

  /** Return "ID – Name" if a label exists, otherwise just "ID". Plain text, safe for both text nodes and HTML attributes. */
  function display(type, id) {
    if (id == null || id === '') return '—';
    const name = get(type, String(id));
    return name ? `${id} – ${name}` : String(id);
  }

  /** Same as display() but HTML-escaped — use when inserting into innerHTML. */
  function displayEscaped(type, id) {
    return _esc(display(type, id));
  }

  function _esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /**
   * Return an HTML snippet showing ID prominently with name as secondary text below.
   * Falls back to plain display() if no name configured.
   */
  function displayHtml(type, id) {
    if (id == null || id === '') return '—';
    const name = get(type, String(id));
    if (!name) return _esc(String(id));
    return `<span>${_esc(String(id))}</span><span style="display:block;font-size:10px;color:var(--sl-text-muted)">${_esc(name)}</span>`;
  }

  /**
   * Return all configured entries for a dimension type.
   * Shape: [{ id, name }, ...]
   */
  function list(type) {
    const entries = _map?.[type] || {};
    return Object.entries(entries).map(([id, name]) => ({ id, name }));
  }

  /**
   * Update a single label entry in memory and return the serialized JSON for saving.
   * Does NOT persist — caller is responsible for saving via Api.saveConfig({ orgUnitLabels: result }).
   */
  function set(type, id, name) {
    if (!_map[type]) _map[type] = {};
    if (name) {
      _map[type][String(id)] = name;
    } else {
      delete _map[type][String(id)];
    }
    return JSON.stringify(_map);
  }

  /** Remove all entries for a dimension type. Returns serialized JSON for saving. */
  function clearType(type) {
    delete _map[type];
    return JSON.stringify(_map);
  }

  /** Raw serialized map for saving to config. */
  function serialize() {
    return JSON.stringify(_map);
  }

  return { init, get, display, displayEscaped, displayHtml, list, set, clearType, serialize, classifySpend };
});
