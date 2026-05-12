// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
/**
 * Pure helper functions for supplier relationship metrics.
 * All metrics are computed from data already available on the client — no extra API calls.
 * UMD wrapper: loadable via sap.ui.define (SAPUI5) and require (Jest).
 */
/* global sap */
(function (factory) {
  if (typeof sap !== 'undefined' && sap.ui && typeof sap.ui.define === 'function') {
    sap.ui.define([], factory);
  } else if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory();
  }
}(function () {
  'use strict';

  /**
   * Compute annualised relationship metrics for a supplier from the selected-period data.
   *
   * @param {object}   kpiData  - KpiSummary result for this supplier
   * @param {object[]} poData   - PO header rows for this supplier in the period
   * @param {string}   dateFrom - period start YYYY-MM-DD
   * @param {string}   dateTo   - period end YYYY-MM-DD
   * @returns {{avgValuePerYear, ordersPerYear, firstPOInPeriod, lastPOInPeriod, onTimeDeliveryPct}}
   */
  function buildProfile(kpiData, poData, dateFrom, dateTo) {
    const from  = new Date(dateFrom);
    const to    = new Date(dateTo);
    const years = Math.max(1 / 12, (to - from) / (365.25 * 24 * 3600 * 1000));

    const netAmount = Number(kpiData.totalNetAmount || 0);
    const poCount   = Number(kpiData.totalPOCount   || 0);

    let firstDate = null;
    let lastDate  = null;
    for (const r of poData) {
      const d = r.PurchaseOrderDate || r.CreationDate;
      if (!d) continue;
      if (!firstDate || d < firstDate) firstDate = d;
      if (!lastDate  || d > lastDate)  lastDate  = d;
    }

    const overdueCount = Number(kpiData.overduePOCount || 0);
    const onTimePct    = poCount > 0 ? Math.round(100 * (1 - overdueCount / poCount)) : null;

    return {
      avgValuePerYear:  years > 0 ? netAmount / years : 0,
      ordersPerYear:    years > 0 ? poCount   / years : 0,
      firstPOInPeriod:  firstDate,
      lastPOInPeriod:   lastDate,
      onTimeDeliveryPct: onTimePct
    };
  }

  function _esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /**
   * Format an address object from _SupplierAddress expand into a single HTML string.
   * Fields: OrganizationName1, StreetName, PostalCode, CityName, Country.
   * Gracefully omits missing fields.
   *
   * @param {object} addr - _SupplierAddress object (may be null/undefined)
   * @returns {string}    - HTML fragment or empty string
   */
  function formatAddress(addr) {
    if (!addr) return '';
    const parts = [];
    if (addr.StreetName) parts.push(_esc(addr.StreetName));
    const cityLine = [addr.PostalCode, addr.CityName].filter(Boolean).map(_esc).join(' ');
    if (cityLine) parts.push(cityLine);
    if (addr.Country) parts.push(_esc(addr.Country));
    return parts.join('<br>');
  }

  return { buildProfile, formatAddress };
}));
