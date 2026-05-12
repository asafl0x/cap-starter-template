// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
sap.ui.define([], function () {
  'use strict';

  const BASE_SPEND  = '/spend';
  const BASE_CONFIG = '/config';
  const BASE_ALERTS = '/alerts';

  /**
   * Build OData v4 system-query-option string (for entity reads: $filter, $top, …).
   * These appear after the `?` in the URL: `/Entity?$filter=...&$top=100`
   */
  function _qs(obj) {
    return Object.entries(obj)
      .filter(([, v]) => v != null && v !== '')
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
      .join('&');
  }

  /**
   * Build an OData v4 function-call URL with parameters in the call parentheses.
   * CAP only populates req.data from these path-level parameters, NOT from query-string params.
   *
   * Rules (OData v4 §5.1.1):
   *   - Edm.Date  → bare:   dateFrom=2024-01-01
   *   - Edm.Int32 → bare:   top=5
   *   - Edm.String → quoted: dateField='CreationDate'
   *     Internal single-quotes are escaped as ''.
   *     The value is URL-encoded so {, }, ", [, ] etc. are safe in the path.
   */
  function _fn(path, params) {
    const parts = [];
    for (const [k, v] of Object.entries(params)) {
      if (v == null || v === '') continue;
      if (typeof v === 'number') {
        parts.push(`${k}=${v}`);
      } else {
        const s = String(v);
        if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
          // Edm.Date literal — no quotes
          parts.push(`${k}=${s}`);
        } else {
          // Edm.String literal — single-quote wrap, escape internal ', URL-encode value
          const escaped   = s.replace(/'/g, "''");
          const urlSafe   = encodeURIComponent(escaped).replace(/%27%27/g, "''");
          parts.push(`${k}='${urlSafe}'`);
        }
      }
    }
    return `${path}(${parts.join(',')})`;
  }

  const REFRESH_KEY    = 'sl_force_refresh_ts';
  const REFRESH_TTL_MS = 10000;

  function setForceRefresh() {
    localStorage.setItem(REFRESH_KEY, Date.now().toString());
  }

  function _isForceRefresh() {
    const ts = parseInt(localStorage.getItem(REFRESH_KEY) || '0', 10);
    return (Date.now() - ts) < REFRESH_TTL_MS;
  }

  // CAP requires x-csrf-token on all mutating requests (POST/PATCH/DELETE).
  // Fetch once per page session; token is reset if we get a 403.
  let _csrf = null;
  async function _csrfToken() {
    if (_csrf) return _csrf;
    try {
      const r = await fetch(`${BASE_CONFIG}/`, { headers: { 'x-csrf-token': 'fetch' } });
      _csrf = r.headers.get('x-csrf-token') || '';
    } catch { _csrf = ''; }
    return _csrf;
  }

  async function _get(url) {
    const headers = { Accept: 'application/json' };
    if (_isForceRefresh()) headers['x-spend-refresh'] = 'true';
    const res = await fetch(url, { headers });
    if (res.status === 401) {
      // Not authenticated — in BTP the app router handles the redirect;
      // in local dev navigate to the CAP root to trigger the mocked auth challenge.
      if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        window.location.href = '/';
      }
      throw new Error('Not authenticated (401). Please log in.');
    }
    if (!res.ok) throw new Error(`GET ${url} → ${res.status} ${res.statusText}`);
    return res.json();
  }

  async function _post(url, body, _retried = false) {
    const csrf = await _csrfToken();
    const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
    if (csrf) headers['x-csrf-token'] = csrf;
    const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
    if (res.status === 401) {
      if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        window.location.href = '/';
      }
      throw new Error('Not authenticated (401). Please log in.');
    }
    if (res.status === 403 && !_retried) {
      _csrf = null; // invalidate and retry once (handles stale/missing CSRF token)
      return _post(url, body, true);
    }
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      throw new Error(`POST ${url} → ${res.status}: ${txt}`);
    }
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('application/json')) return res.json();
    return res.text();
  }

  async function _patch(url, body) {
    const csrf = await _csrfToken();
    const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
    if (csrf) headers['x-csrf-token'] = csrf;
    const res = await fetch(url, { method: 'PATCH', headers, body: JSON.stringify(body) });
    if (!res.ok) throw new Error(`PATCH ${url} → ${res.status}`);
    return res.json().catch(() => null);
  }

  async function _delete(url) {
    const csrf = await _csrfToken();
    const headers = csrf ? { 'x-csrf-token': csrf } : {};
    const res = await fetch(url, { method: 'DELETE', headers });
    if (!res.ok) throw new Error(`DELETE ${url} → ${res.status}`);
  }

  // ── Spend Service ──────────────────────────────────────────────────────────

  function kpiSummary({ dateFrom, dateTo, dateField, filters, search } = {}) {
    return _get(_fn(`${BASE_SPEND}/KpiSummary`, { dateFrom, dateTo, dateField, filters, search }));
  }

  function spendByDimension({ dimension, dateFrom, dateTo, dateField, filters, search } = {}) {
    return _get(_fn(`${BASE_SPEND}/SpendByDimension`, { dimension, dateFrom, dateTo, dateField, filters, search }));
  }

  function spendTrend({ dateFrom, dateTo, dateField, groupBy, filters, search } = {}) {
    return _get(_fn(`${BASE_SPEND}/SpendTrend`, { dateFrom, dateTo, dateField, groupBy, filters, search }));
  }

  function topSuppliers({ dateFrom, dateTo, dateField, top, filters, search } = {}) {
    return _get(_fn(`${BASE_SPEND}/TopSuppliers`, { dateFrom, dateTo, dateField, top, filters, search }));
  }

  function filterValues({ dateFrom, dateTo, dateField } = {}) {
    return _get(_fn(`${BASE_SPEND}/FilterValues`, { dateFrom, dateTo, dateField }))
      .then(r => r?.value ?? r ?? {});
  }

  function systemInfo() {
    return _get(`${BASE_SPEND}/SystemInfo()`)
      .then(r => r?.value ?? r ?? {});
  }

  async function exportPOItems({ dateFrom, dateTo, dateField, filters, maxRows, search } = {}) {
    const url = _fn(`${BASE_SPEND}/ExportPOItems`, { dateFrom, dateTo, dateField, filters, maxRows, search });
    const res = await fetch(url, {
      headers: { Accept: 'text/plain,application/json' }
    });
    if (!res.ok) throw new Error(`ExportPOItems → ${res.status}`);
    const text = await res.text();
    try { const j = JSON.parse(text); return j?.value ?? text; } catch { return text; }
  }

  function poMonitorRows({ dateFrom, dateTo, dateField, filters, search } = {}) {
    return _get(_fn(`${BASE_SPEND}/POMonitorRows`, { dateFrom, dateTo, dateField, filters, search }))
      .then(r => {
        const raw = r?.value ?? r;
        if (typeof raw === 'string') {
          try { return JSON.parse(raw); } catch { return []; }
        }
        return Array.isArray(raw) ? raw : [];
      });
  }

  function purchaseOrders({ $filter, $top, $skip, $orderby, $select, $expand, $search } = {}) {
    const q = _qs({ $filter, $top, $skip, $orderby, $select, $expand, $search });
    return _get(`${BASE_SPEND}/PurchaseOrders${q ? '?' + q : ''}`);
  }

  function purchaseOrderItems({ $filter, $top, $skip, $orderby, $select, $search } = {}) {
    const q = _qs({ $filter, $top, $skip, $orderby, $select, $search });
    return _get(`${BASE_SPEND}/PurchaseOrderItems${q ? '?' + q : ''}`);
  }

  function accountAssignments({ $filter, $top, $select } = {}) {
    const q = _qs({ $filter, $top, $select });
    return _get(`${BASE_SPEND}/AccountAssignments${q ? '?' + q : ''}`);
  }

  // ── Config Service ─────────────────────────────────────────────────────────

  function getConfig() {
    return _get(`${BASE_CONFIG}/Config`).then(r => r?.value?.[0] ?? r?.value ?? {});
  }

  function saveConfig(data) {
    return _patch(`${BASE_CONFIG}/Config('main')`, data);
  }

  function testConnection(body) {
    return _post(`${BASE_CONFIG}/TestConnection`, body || {});
  }

  function testBtpAvailability() {
    return _post(`${BASE_CONFIG}/TestBtpAvailability`, {});
  }

  function listDestinations() {
    return _post(`${BASE_CONFIG}/ListDestinations`, {});
  }

  function readLocalDestinations() {
    return _post(`${BASE_CONFIG}/ReadLocalDestinations`, {});
  }

  function writeLocalDestinations(content) {
    return _post(`${BASE_CONFIG}/WriteLocalDestinations`, { content });
  }

  // ── Alert Service ──────────────────────────────────────────────────────────

  function getAlerts({ $filter, $orderby } = {}) {
    const q = _qs({ $filter, $orderby });
    return _get(`${BASE_ALERTS}/Alerts${q ? '?' + q : ''}`);
  }

  function getAlertHistory({ $top } = {}) {
    const q = _qs({ $expand: 'alert', $orderby: 'triggeredAt desc', $top: $top || 50 });
    return _get(`${BASE_ALERTS}/AlertHistory?${q}`);
  }

  function createAlert(body) {
    return _post(`${BASE_ALERTS}/Alerts`, body);
  }

  function updateAlert(id, body) {
    return _patch(`${BASE_ALERTS}/Alerts(${id})`, body);
  }

  function deleteAlert(id) {
    return _delete(`${BASE_ALERTS}/Alerts(${id})`);
  }

  function evaluateAlerts() {
    return _post(`${BASE_ALERTS}/EvaluateAlerts`, {});
  }

  function dismissAlert(alertId) {
    return _post(`${BASE_ALERTS}/DismissAlert`, { alertId });
  }

  return {
    kpiSummary, spendByDimension, spendTrend, topSuppliers, filterValues, systemInfo,
    exportPOItems, poMonitorRows, purchaseOrders, purchaseOrderItems, accountAssignments,
    getConfig, saveConfig, testConnection, testBtpAvailability, listDestinations,
    readLocalDestinations, writeLocalDestinations,
    getAlerts, getAlertHistory, createAlert, updateAlert, deleteAlert,
    evaluateAlerts, dismissAlert,
    setForceRefresh
  };
});
