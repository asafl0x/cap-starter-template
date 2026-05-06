sap.ui.define([
  'sap/ui/core/mvc/Controller',
  'sap/ui/model/json/JSONModel',
  'spendlens/cockpit/lib/ApiClient',
  'spendlens/cockpit/lib/Formatters'
], function (Controller, JSONModel, Api, Fmt) {
  'use strict';

  // Fields available on PurchaseOrderItem entity (header-level fields excluded).
  // PurchasingOrganization and PurchasingGroup live on the header — not on item entity.
  const SELECT = [
    'PurchaseOrder', 'PurchaseOrderItem', 'PurchaseOrderType',
    'CompanyCode', 'Plant', 'Supplier', 'MaterialGroup', 'PurchaseOrderItemText',
    'NetAmount', 'DocumentCurrency',
    'IsCompletelyDelivered', 'IsFinallyInvoiced',
    'GoodsReceiptLatestCreationDate'
  ].join(',');

  // Filters that can be applied at item level (header-only org fields are excluded).
  const ITEM_LEVEL_FILTERS = new Set([
    'CompanyCode', 'Plant', 'Supplier', 'MaterialGroup', 'PurchaseOrderType'
  ]);

  const PAGE_SIZE = 2000;

  return Controller.extend('spendlens.cockpit.controller.PODrilldown', {

    onInit() {
      const model = new JSONModel({ items: [], totalCount: 0, hasMore: false });
      this.getView().setModel(model, 'drilldown');
      this._queryParams = {};

      this.getOwnerComponent().getRouter()
        .getRoute('podrilldown')
        .attachPatternMatched(this._onRouteMatched, this);
    },

    _onRouteMatched(evt) {
      const q = evt.getParameter('arguments')?.['?query'] || {};
      this._queryParams = {
        dim:       q.dim       || '',
        val:       q.val       || '',
        label:     q.label     ? decodeURIComponent(q.label) : 'PO Items',
        dateFrom:  q.dateFrom  || '',
        dateTo:    q.dateTo    || '',
        dateField: q.dateField || 'CreationDate',
        filters:   q.filters   ? decodeURIComponent(q.filters) : '{}',
        search:    q.search    ? decodeURIComponent(q.search) : ''
      };
      this._updateHeader();
      this._loadItems();
    },

    _updateHeader() {
      const { label, dateFrom, dateTo, search } = this._queryParams;

      const titleEl = this.byId('drillTitle');
      if (titleEl) titleEl.setText(`PO Items — ${label}`);
      
      const searchEl = this.byId('drillSearchField');
      if (searchEl && search) searchEl.setValue(search);
      else if (searchEl) searchEl.setValue('');

      const drEl = this.byId('dateRange');
      if (drEl && dateFrom && dateTo) {
        drEl.setDateValue(new Date(dateFrom));
        drEl.setSecondDateValue(new Date(dateTo));
      }

      const ctxEl = this.byId('drillContext');
      if (ctxEl) {
        const { filters } = this._queryParams;
        let parsed = {};
        try { parsed = JSON.parse(filters); } catch { /* ignore */ }
        const parts = [];
        Object.entries(parsed).forEach(([k, v]) => {
          if (Array.isArray(v) && v.length) parts.push(`${k}: ${v.join(', ')}`);
          else if (v && !Array.isArray(v)) parts.push(`${k}: ${v}`);
        });
        ctxEl.setText(parts.length ? parts.join('  |  ') : 'No additional filters');
      }
    },

    // ── Data loading ──────────────────────────────────────────────

    async _loadItems(skip) {
      const table = this.byId('poTable');
      if (table) table.setBusy(true);

      const { dateFrom, dateTo, dateField, filters, search } = this._queryParams;
      const filterObj = (() => { try { return JSON.parse(filters); } catch { return {}; } })();

      // Build OData $filter string
      const filterParts = [];

      // Date filter (mandatory). Items only have GoodsReceiptLatestCreationDate —
      // CreationDate and LastChangeDateTime are header-level and not available on items.
      if (dateFrom) filterParts.push(`GoodsReceiptLatestCreationDate ge ${dateFrom}`);
      if (dateTo)   filterParts.push(`GoodsReceiptLatestCreationDate le ${dateTo}`);

      // Active filters — only apply fields that exist on the item entity.
      Object.entries(filterObj).forEach(([k, v]) => {
        if (!v || !ITEM_LEVEL_FILTERS.has(k)) return;
        const vals = Array.isArray(v) ? v : [v];
        if (!vals.length) return;
        const inList = vals.map(x => `'${x.replace(/'/g, "''")}'`).join(',');
        filterParts.push(`${k} in (${inList})`);
      });

      const $filter = filterParts.join(' and ');

      try {
        const raw   = await Api.purchaseOrderItems({
          $filter,
          $search:  search || undefined,
          $select:  SELECT,
          $orderby: 'PurchaseOrder desc,PurchaseOrderItem asc',
          $top:     PAGE_SIZE,
          $skip:    skip || 0
        });
        const rows = (raw?.value ?? raw ?? []).map(r => this._enrichRow(r));

        const model = this.getView().getModel('drilldown');
        if (skip) {
          model.setProperty('/items', [...model.getProperty('/items'), ...rows]);
        } else {
          model.setProperty('/items', rows);
        }
        model.setProperty('/hasMore', rows.length >= PAGE_SIZE);

        const loadMoreBtn = this.byId('loadMoreBtn');
        if (loadMoreBtn) loadMoreBtn.setEnabled(rows.length >= PAGE_SIZE);

        const countEl = this.byId('drillCount');
        if (countEl) {
          const total = (skip || 0) + rows.length;
          countEl.setText(`${total} item${total !== 1 ? 's' : ''} loaded`);
        }
      } catch (e) {
        sap.m.MessageToast.show('Failed to load PO items: ' + e.message);
      } finally {
        if (table) table.setBusy(false);
      }
    },

    _enrichRow(r) {
      const today = new Date().toISOString().split('T')[0];
      const grDue = r.GoodsReceiptLatestCreationDate;
      const overdue = grDue && grDue < today && !r.IsCompletelyDelivered;
      return {
        ...r,
        NetAmount:          r.NetAmount ? Number(r.NetAmount).toFixed(2) : '0.00',
        _amountState:       overdue ? 'Error' : 'None',
        _deliveredIcon:     r.IsCompletelyDelivered ? 'sap-icon://accept' : 'sap-icon://cancel',
        _deliveredColor:    r.IsCompletelyDelivered ? '#0cce6b' : '#8899b4',
        _invoicedIcon:      r.IsFinallyInvoiced     ? 'sap-icon://accept' : 'sap-icon://cancel',
        _invoicedColor:     r.IsFinallyInvoiced     ? '#0cce6b' : '#8899b4'
      };
    },

    _dateLiteral(field, val, edge) {
      if (field === 'LastChangeDateTime' && /^\d{4}-\d{2}-\d{2}$/.test(val)) {
        return edge === 'to' ? `${val}T23:59:59Z` : `${val}T00:00:00Z`;
      }
      return val;
    },

    // ── Export ────────────────────────────────────────────────────

    async onExport() {
      const { dateFrom, dateTo, dateField, filters, label } = this._queryParams;
      const filterObj = (() => { try { return JSON.parse(filters); } catch { return {}; } })();
      try {
        const csv = await Api.exportPOItems({ dateFrom, dateTo, dateField, filters: JSON.stringify(filterObj), maxRows: 5000 });
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url  = URL.createObjectURL(blob);
        const a    = document.createElement('a');
        a.href     = url;
        a.download = `PO_Export_${label.replace(/[^a-zA-Z0-9]/g, '_')}_${dateFrom}_${dateTo}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch (e) {
        sap.m.MessageToast.show('Export failed: ' + e.message);
      }
    },

    onLoadMore() {
      const current = this.getView().getModel('drilldown').getProperty('/items').length;
      this._loadItems(current);
    },

    // ── Navigation & Actions ────────────────────────────────────────

    onRefresh() {
      // Sync DateRange
      const drEl = this.byId('dateRange');
      const start = drEl.getDateValue();
      const end = drEl.getSecondDateValue();
      if (start && end) {
        const state = this.getOwnerComponent().getModel('state');
        state.setProperty('/dateFrom', start.toISOString().split('T')[0]);
        state.setProperty('/dateTo', end.toISOString().split('T')[0]);
        this._queryParams.dateFrom = start.toISOString().split('T')[0];
        this._queryParams.dateTo = end.toISOString().split('T')[0];
      }

      // Sync Search
      const searchEl = this.byId('drillSearchField');
      if (searchEl) {
        this._queryParams.search = searchEl.getValue() || '';
      }

      this._routerUpdate();
    },

    _routerUpdate() {
      const router = this.getOwnerComponent().getRouter();
      router.navTo('podrilldown', {
        '?query': {
          dim:       this._queryParams.dim,
          val:       this._queryParams.val,
          label:     encodeURIComponent(this._queryParams.label),
          dateFrom:  this._queryParams.dateFrom,
          dateTo:    this._queryParams.dateTo,
          dateField: this._queryParams.dateField,
          filters:   encodeURIComponent(this._queryParams.filters),
          search:    encodeURIComponent(this._queryParams.search || '')
        }
      }, true); // true = replace history
    },

    onBack() {
      this.getOwnerComponent().getRouter().navTo('dashboard');
    }
  });
});