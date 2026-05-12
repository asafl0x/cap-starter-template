// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
/**
 * Pure functions for PO Monitor item aggregation, row merging, and tab filtering.
 * No SAPUI5 or Formatters dependencies — fully testable in Node.js/Jest.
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
   * Aggregate a flat array of PO item rows into a Map keyed by PurchaseOrder.
   * Boolean flags (isCompletelyDelivered, isFinallyInvoiced) start as true and
   * are set to false as soon as any item contradicts them — i.e. all-or-nothing.
   * isOrderAcknRqd / invoiceIsExpected are true if ANY item requires it.
   * grlcDate tracks the EARLIEST GoodsReceiptLatestCreationDate across items.
   *
   * @param {object[]} items
   * @returns {Map<string, object>}
   */
  function aggregateItems(items) {
    const poItems = new Map();
    for (const it of items) {
      const po = it.PurchaseOrder;
      if (!poItems.has(po)) {
        poItems.set(po, {
          netAmount:            0,
          cur:                  it.DocumentCurrency || '',
          plants:               new Set(),
          materialGroups:       new Set(),
          isCompletelyDelivered: true,
          isFinallyInvoiced:    true,
          isOrderAcknRqd:       false,
          invoiceIsExpected:    false,
          grlcDate:             '',
          firstItemText:        it.PurchaseOrderItemText || ''
        });
      }
      const agg = poItems.get(po);
      agg.netAmount += Number(it.NetAmount || 0);
      if (it.Plant)         agg.plants.add(it.Plant);
      if (it.MaterialGroup) agg.materialGroups.add(it.MaterialGroup);
      if (!it.IsCompletelyDelivered) agg.isCompletelyDelivered = false;
      if (!it.IsFinallyInvoiced)     agg.isFinallyInvoiced     = false;
      if (it.IsOrderAcknRqd)         agg.isOrderAcknRqd        = true;
      if (it.InvoiceIsExpected)      agg.invoiceIsExpected      = true;
      // Keep the earliest delivery deadline
      const d = it.GoodsReceiptLatestCreationDate;
      if (d && (!agg.grlcDate || d < agg.grlcDate)) {
        agg.grlcDate = d;
      }
    }
    return poItems;
  }

  /**
   * Merge PO header rows with aggregated item data.
   * Returns a new array of plain objects — one per header — with computed fields:
   *   _supplierName, _netAmount, _currency, _plants, _materialGroups,
   *   _grlcDate, _isOverdue, _isUnack, _isFinallyInvoiced, _isCompletelyDelivered
   *
   * Note: _badge (HTML for the status badge) is NOT computed here — that requires
   * Formatters.poStatusBadge() and is added by the controller after merging.
   *
   * @param {object[]} headers
   * @param {Map<string, object>} poItems - output of aggregateItems()
   * @param {string} today - ISO date string 'YYYY-MM-DD' for overdue comparison
   * @returns {object[]}
   */
  function mergeRows(headers, poItems, today) {
    return headers.map(h => {
      const agg = poItems.get(h.PurchaseOrder) || {};
      return {
        ...h,
        _supplierName:         h._SupplierAddress?.OrganizationName1 || '',
        _netAmount:            agg.netAmount || 0,
        _currency:             agg.cur || h.DocumentCurrency || '',
        _plants:               agg.plants         ? [...agg.plants].join(', ')         : '',
        _materialGroups:       agg.materialGroups ? [...agg.materialGroups].join(', ') : '',
        _description:          agg.firstItemText || '',
        _grlcDate:             agg.grlcDate || '',
        _isOverdue:            !!(agg.grlcDate && agg.grlcDate < today && !agg.isCompletelyDelivered),
        _isUnack:              !!(agg.isOrderAcknRqd),
        _isFinallyInvoiced:    !!(agg.isFinallyInvoiced),
        _isCompletelyDelivered: !!(agg.isCompletelyDelivered),
      };
    });
  }

  /**
   * Filter merged rows by active tab and search string.
   *
   * @param {object[]} rows
   * @param {string}   activeTab  - 'all' | 'overdue' | 'pendingRelease' | 'unacknowledged'
   * @param {string}   search     - lower-cased search string (already trimmed)
   * @returns {object[]}
   */
  function filterRows(rows, activeTab, search) {
    let filtered = rows;
    if (activeTab === 'overdue')        filtered = filtered.filter(r => r._isOverdue);
    if (activeTab === 'pendingRelease') filtered = filtered.filter(r => r.ReleaseIsNotCompleted);
    if (activeTab === 'unacknowledged') filtered = filtered.filter(r => r._isUnack);
    if (activeTab === 'blocked')        filtered = filtered.filter(r => r.PurchasingProcessingStatus === 'B');
    if (activeTab === 'notInvoiced')    filtered = filtered.filter(r => !r._isFinallyInvoiced);
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(r =>
        (r.PurchaseOrder          || '').toLowerCase().includes(q) ||
        (r.Supplier               || '').toLowerCase().includes(q) ||
        (r._supplierName          || '').toLowerCase().includes(q) ||
        (r._description           || '').toLowerCase().includes(q) ||
        (r.CompanyCode            || '').toLowerCase().includes(q) ||
        (r.PurchasingGroup        || '').toLowerCase().includes(q) ||
        (r.PurchasingOrganization || '').toLowerCase().includes(q) ||
        (r._plants                || '').toLowerCase().includes(q) ||
        (r._materialGroups        || '').toLowerCase().includes(q) ||
        (r.CreatedByUser          || '').toLowerCase().includes(q) ||
        (r._requestors            || '').toLowerCase().includes(q)
      );
    }
    return filtered;
  }

  return { aggregateItems, mergeRows, filterRows };
}));
