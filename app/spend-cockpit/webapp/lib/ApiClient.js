sap.ui.define([], function () {
  'use strict';

  const BASE_SPEND  = '/spend';
  const BASE_ALERT  = '/alerts';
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

  async function _delete(url) {
    const res = await fetch(url, { method: 'DELETE' });
    if (!res.ok) throw new Error(`DELETE ${url} → ${res.status}`);
  }

  // ─── Spend Service ──────────────────────────────────────────────────────────

  function kpiSummary({ dateFrom, dateTo, dateField, filters } = {}) {
    const q = _qs({ dateFrom, dateTo, dateField, filters });
    return _get(`${BASE_SPEND}/KpiSummary()?${q}`);
  }

  function spendByDimension({ dimension, dateFrom, dateTo, dateField, filters } = {}) {
    const q = _qs({ dimension, dateFrom, dateTo, dateField, filters });
    return _get(`${BASE_SPEND}/SpendByDimension()?${q}`);
  }

  function spendTrend({ dateFrom, dateTo, dateField, groupBy } = {}) {
    const q = _qs({ dateFrom, dateTo, dateField, groupBy });
    return _get(`${BASE_SPEND}/SpendTrend()?${q}`);
  }

  function topSuppliers({ dateFrom, dateTo, dateField, top, filters } = {}) {
    const q = _qs({ dateFrom, dateTo, dateField, top, filters });
    return _get(`${BASE_SPEND}/TopSuppliers()?${q}`);
  }

  function alertCount() {
    return _get(`${BASE_SPEND}/AlertCount()`).then(r => r?.value ?? r ?? 0);
  }

  async function exportPOItems({ dateFrom, dateTo, dateField, filters, maxRows } = {}) {
    const q = _qs({ dateFrom, dateTo, dateField, filters, maxRows });
    const res = await fetch(`${BASE_SPEND}/ExportPOItems()?${q}`, { headers: { Accept: 'text/plain,application/json' } });
    if (!res.ok) throw new Error(`ExportPOItems → ${res.status}`);
    const text = await res.text();
    // Strip OData JSON wrapper if present
    try {
      const json = JSON.parse(text);
      return json?.value ?? text;
    } catch {
      return text;
    }
  }

  function purchaseOrderItems({ $filter, $top, $skip, $orderby, $select } = {}) {
    const q = _qs({ $filter, $top, $skip, $orderby, $select });
    return _get(`${BASE_SPEND}/PurchaseOrderItems?${q}`);
  }

  function purchaseOrders({ $filter, $top, $skip, $orderby, $select } = {}) {
    const q = _qs({ $filter, $top, $skip, $orderby, $select });
    return _get(`${BASE_SPEND}/PurchaseOrders?${q}`);
  }

  // ─── Alert Service ──────────────────────────────────────────────────────────

  function getAlerts() {
    return _get(`${BASE_ALERT}/Alerts`).then(r => r?.value ?? []);
  }

  function createAlert(data) {
    return _post(`${BASE_ALERT}/Alerts`, data);
  }

  function updateAlert(id, data) {
    return _patch(`${BASE_ALERT}/Alerts(${id})`, data);
  }

  function deleteAlert(id) {
    return _delete(`${BASE_ALERT}/Alerts(${id})`);
  }

  function evaluateAlerts() {
    return _post(`${BASE_ALERT}/EvaluateAlerts`, {});
  }

  function getAlertHistory(alertId) {
    const f = alertId ? `?$filter=alert_ID eq ${alertId}&$orderby=triggeredAt desc&$top=20` : '?$orderby=triggeredAt desc&$top=50';
    return _get(`${BASE_ALERT}/AlertHistory${f}`).then(r => r?.value ?? []);
  }

  function dismissAlert(alertId) {
    return _post(`${BASE_ALERT}/DismissAlert`, { alertId });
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

  return {
    kpiSummary, spendByDimension, spendTrend, topSuppliers, alertCount,
    exportPOItems, purchaseOrderItems, purchaseOrders,
    getAlerts, createAlert, updateAlert, deleteAlert, evaluateAlerts, getAlertHistory, dismissAlert,
    getConfig, saveConfig, testConnection,
  };
});
