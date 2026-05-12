// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
/**
 * Pure filter-building helpers shared between UI controllers and tests.
 * No SAPUI5 dependencies — safe to require in Node.js.
 * UMD wrapper makes this loadable via sap.ui.define (SAPUI5) and require (Jest).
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
   * Convert activeFilters object (from state model) to the JSON string
   * expected by the CAP custom functions' `filters` parameter.
   * Only dimensions with at least one value are included.
   *
   * @param {object} af - activeFilters: { CompanyCode: [], Supplier: ['A001'], ... }
   * @returns {string}  - '' (no filters) or '{"Supplier":["A001"]}'
   */
  function buildFilters(af) {
    const out = {};
    Object.entries(af || {}).forEach(([k, v]) => {
      if (Array.isArray(v) && v.length) out[k] = v;
    });
    return Object.keys(out).length ? JSON.stringify(out) : '';
  }

  /**
   * Build an OData v4 function-call URL with parameters in the call parentheses.
   *
   * OData v4 §5.1.1 rules applied:
   *   - Edm.Date (YYYY-MM-DD) → bare:    dateFrom=2024-01-01
   *   - number                → bare:    top=5
   *   - Edm.String            → quoted:  dateField='CreationDate'
   *     Internal single-quotes are escaped as '' (OData convention).
   *     The value is encodeURIComponent'd so {, }, ", [, ] etc. are safe in the URL path.
   *
   * CAP (Node.js) populates req.data from these path-level parameters.
   * Query-string params (?key=val) are NOT mapped to req.data for OData functions.
   *
   * @param {string} path   - e.g. '/spend/KpiSummary'
   * @param {object} params - { dateFrom, dateTo, dateField, filters, ... }
   * @returns {string}      - e.g. "/spend/KpiSummary(dateFrom=2024-01-01,dateField='CreationDate',...)"
   */
  function buildFnUrl(path, params) {
    const parts = [];
    for (const [k, v] of Object.entries(params)) {
      if (v == null || v === '') continue;
      if (typeof v === 'number') {
        parts.push(`${k}=${v}`);
      } else {
        const s = String(v);
        if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
          // Edm.Date literal — no quotes required by OData v4 spec
          parts.push(`${k}=${s}`);
        } else {
          // Edm.String literal:
          //   1. Escape internal ' as '' (OData string escaping)
          //   2. URL-encode the whole value (handles {, }, ", [, ], : etc.)
          //   3. Restore %27%27 back to '' so OData escaping survives URL decode on server
          const odataEscaped = s.replace(/'/g, "''");
          const urlSafe = encodeURIComponent(odataEscaped).replace(/%27%27/g, "''");
          parts.push(`${k}='${urlSafe}'`);
        }
      }
    }
    return `${path}(${parts.join(',')})`;
  }

  /**
   * Build a separate OData $filter string for header-level and item-level
   * entity reads in POMonitor.  Returns { headerFilter, itemFilter }.
   *
   * Header fields: CompanyCode, PurchasingOrganization, PurchasingGroup, Supplier + date
   * Item fields:   CompanyCode, Plant, MaterialGroup
   */
  function buildPOFilters({ dateFrom, dateTo, dateField = 'CreationDate', activeFilters = {}, drillFilter = null }) {
    const inList = vals => vals.map(v => `'${v}'`).join(',');
    const af = activeFilters;

    const headerParts = [];
    if (dateFrom) headerParts.push(`${dateField} ge ${dateFrom}`);
    if (dateTo)   headerParts.push(`${dateField} le ${dateTo}`);
    if (af.CompanyCode?.length)            headerParts.push(`CompanyCode in (${inList(af.CompanyCode)})`);
    if (af.PurchasingOrganization?.length) headerParts.push(`PurchasingOrganization in (${inList(af.PurchasingOrganization)})`);
    if (af.PurchasingGroup?.length)        headerParts.push(`PurchasingGroup in (${inList(af.PurchasingGroup)})`);
    if (af.Supplier?.length)               headerParts.push(`Supplier in (${inList(af.Supplier)})`);
    if (drillFilter) {
      const headerDims = new Set(['CompanyCode','PurchasingOrganization','PurchasingGroup','Supplier']);
      if (headerDims.has(drillFilter.dim)) headerParts.push(`${drillFilter.dim} eq '${drillFilter.val}'`);
    }

    const itemParts = [];
    if (af.CompanyCode?.length)   itemParts.push(`CompanyCode in (${inList(af.CompanyCode)})`);
    if (af.Plant?.length)         itemParts.push(`Plant in (${inList(af.Plant)})`);
    if (af.MaterialGroup?.length) itemParts.push(`MaterialGroup in (${inList(af.MaterialGroup)})`);
    if (drillFilter) {
      const itemDims = new Set(['Plant','MaterialGroup']);
      if (itemDims.has(drillFilter.dim)) itemParts.push(`${drillFilter.dim} eq '${drillFilter.val}'`);
    }

    return {
      headerFilter: headerParts.join(' and '),
      itemFilter:   itemParts.join(' and ')
    };
  }

  /**
   * Build an OData $filter for the PurchaseOrderItem entity that:
   *   1. Restricts to the given PO numbers (PurchaseOrder in (...))
   *   2. Optionally appends an existing item-filter string (Plant, MaterialGroup, etc.)
   *
   * For >200 PO numbers call this per batch and merge results client-side.
   *
   * @param {string[]} poNumbers   - array of PO numbers from the header fetch
   * @param {string}   extraFilter - pre-built item filter string (may be empty)
   * @returns {string}
   */
  function buildItemFilter(poNumbers, extraFilter) {
    const parts = [];
    if (extraFilter) parts.push(extraFilter);
    if (poNumbers && poNumbers.length) {
      parts.push(`PurchaseOrder in (${poNumbers.map(p => `'${p}'`).join(',')})`);
    }
    return parts.join(' and ');
  }

  return { buildFilters, buildFnUrl, buildPOFilters, buildItemFilter };
}));
