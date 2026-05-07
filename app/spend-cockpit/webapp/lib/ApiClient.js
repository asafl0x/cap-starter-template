sap.ui.define([], function () {
  'use strict';

  const BASE_SPEND  = '/spend';
  const BASE_CONFIG = '/config';

  function _qs(obj) {
    return Object.entries(obj)
      .filter(([, v]) => v != null && v !== '')
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
      .join('&');
  }

  async function _get(url) {
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`GET ${url} → ${res.status} ${res.statusText}`);
    return res.json();
  }

  async function _post(url, body) {
    const res = await fetch(url, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body:    JSON.stringify(body),
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      throw new Error(`POST ${url} → ${res.status}: ${txt}`);
    }
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('application/json')) return res.json();
    return res.text();
  }

  async function _patch(url, body) {
    const res = await fetch(url, {
      method:  'PATCH',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body:    JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`PATCH ${url} → ${res.status}`);
    return res.json().catch(() => null);
  }

  // ─── Spend Service ──────────────────────────────────────────────────────────

  function kpiSummary({ dateFrom, dateTo, dateField, filters, search } = {}) {
    const q = _qs({ dateFrom, dateTo, dateField, filters, search });
    return _get(`${BASE_SPEND}/KpiSummary()?${q}`);
  }

  function spendByDimension({ dimension, dateFrom, dateTo, dateField, filters, search } = {}) {
    const q = _qs({ dimension, dateFrom, dateTo, dateField, filters, search });
    return _get(`${BASE_SPEND}/SpendByDimension()?${q}`);
  }

  function spendTrend({ dateFrom, dateTo, dateField, groupBy, filters, search } = {}) {
    const q = _qs({ dateFrom, dateTo, dateField, groupBy, filters, search });
    return _get(`${BASE_SPEND}/SpendTrend()?${q}`);
  }

  function topSuppliers({ dateFrom, dateTo, dateField, top, filters, search } = {}) {
    const q = _qs({ dateFrom, dateTo, dateField, top, filters, search });
    return _get(`${BASE_SPEND}/TopSuppliers()?${q}`);
  }

  function filterValues({ dateFrom, dateTo, dateField, search } = {}) {
    const q = _qs({ dateFrom, dateTo, dateField, search });
    return _get(`${BASE_SPEND}/FilterValues()?${q}`).then(r => r?.value ?? r ?? {});
  }

  async function exportPOItems({ dateFrom, dateTo, dateField, filters, maxRows, search } = {}) {
    const q = _qs({ dateFrom, dateTo, dateField, filters, maxRows, search });
    const res = await fetch(`${BASE_SPEND}/ExportPOItems()?${q}`, { headers: { Accept: 'text/plain,application/json' } });
    if (!res.ok) throw new Error(`ExportPOItems → ${res.status}`);
    const text = await res.text();
    try {
      const json = JSON.parse(text);
      return json?.value ?? text;
    } catch {
      return text;
    }
  }

  function purchaseOrderItems({ $filter, $top, $skip, $orderby, $select, $search } = {}) {
    const q = _qs({ $filter, $top, $skip, $orderby, $select, $search });
    return _get(`${BASE_SPEND}/PurchaseOrderItems?${q}`);
  }


  // ─── Config Service ─────────────────────────────────────────────────────────

  function getConfig() {
    return _get(`${BASE_CONFIG}/Config`).then(r => r?.value?.[0] ?? r?.value ?? {});
  }

  function saveConfig(data) {
    return _patch(`${BASE_CONFIG}/Config('main')`, data);
  }

  function testConnection() {
    return _post(`${BASE_CONFIG}/TestConnection`, {});
  }

  function listDestinations() {
    return _post(`${BASE_CONFIG}/ListDestinations`, {});
  }

  // ─── Alert Service ──────────────────────────────────────────────────────────

  const BASE_ALERTS = '/alerts';

  function getAlerts({ $filter } = {}) {
    const q = _qs({ $filter });
    return _get(`${BASE_ALERTS}/Alerts${q ? '?' + q : ''}`);
  }

  function getAlertHistory() {
    return _get(`${BASE_ALERTS}/AlertHistory?$expand=alert&$orderby=triggeredAt desc&$top=50`);
  }

  function createAlert(body) {
    return _post(`${BASE_ALERTS}/Alerts`, body);
  }

  function dismissAlert(alertId) {
    return _post(`${BASE_ALERTS}/AlertHistory(${alertId})/AlertService.DismissAlert`, {});
  }
  
  function evaluateAlerts() {
    return _post(`${BASE_ALERTS}/EvaluateAlerts`, {});
  }

  return {
    kpiSummary, spendByDimension, spendTrend, topSuppliers, filterValues,
    exportPOItems, purchaseOrderItems,
    getConfig, saveConfig, testConnection, listDestinations,
    getAlerts, getAlertHistory, createAlert, dismissAlert, evaluateAlerts
  };
});
