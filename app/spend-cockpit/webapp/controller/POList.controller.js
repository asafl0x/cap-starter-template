sap.ui.define([
  'sap/ui/core/mvc/Controller',
  'sap/ui/model/json/JSONModel',
  'spendlens/cockpit/lib/ApiClient',
  'spendlens/cockpit/lib/Formatters'
], function (Controller, JSONModel, Api, Fmt) {
  'use strict';

  return Controller.extend('spendlens.cockpit.controller.POList', {

    // Expose formatters for use in XML bindings
    fmt: {
      currencyPair: (amount, currency) => {
        if (amount == null) return '—';
        return Fmt.number(amount, 2) + ' ' + (currency || '');
      },
      date: v => Fmt.date(v)
    },

    onInit() {
      this._skip     = 0;
      this._pageSize = 50;

      this.getView().setModel(new JSONModel({ items: [] }));

      this.getOwnerComponent().getRouter()
        .attachRouteMatched(evt => {
          if (evt.getParameter('name') === 'polist') this._load();
        }, this);

      sap.ui.getCore().getEventBus()
        .subscribe('spendlens', 'filtersChanged', this._onFiltersChanged, this);
    },

    onExit() {
      sap.ui.getCore().getEventBus()
        .unsubscribe('spendlens', 'filtersChanged', this._onFiltersChanged, this);
    },

    _onFiltersChanged() { this._skip = 0; this._load(); },

    onFilterChange() { this._skip = 0; this._load(); },
    onRefresh()      { this._skip = 0; this._load(); },

    onPrev() {
      if (this._skip >= this._pageSize) {
        this._skip -= this._pageSize;
        this._load();
      }
    },

    onNext() { this._skip += this._pageSize; this._load(); },

    onPageSizeChange(evt) {
      this._pageSize = parseInt(evt.getSource().getSelectedKey(), 10);
      this._skip     = 0;
      this._load();
    },

    // ── Filter assembly ───────────────────────────────────────────

    _buildFilter() {
      const s         = this.getOwnerComponent().getModel('state');
      const dateFrom  = s.getProperty('/dateFrom');
      const dateTo    = s.getProperty('/dateTo');
      const dateField = s.getProperty('/dateField');
      const parts     = [];

      if (dateFrom) parts.push(`${dateField} ge ${dateFrom}`);
      if (dateTo)   parts.push(`${dateField} le ${dateTo}`);

      const orgMap = {
        fCompany:  'CompanyCode',
        fOrg:      'PurchasingOrganization',
        fGroup:    'PurchasingGroup',
        fPlant:    'Plant',
        fSupplier: 'Supplier',
        fMatGrp:   'MaterialGroup'
      };
      Object.entries(orgMap).forEach(([id, field]) => {
        const v = this.byId(id)?.getValue()?.trim();
        if (v) parts.push(`${field} eq '${v.replace(/'/g, "''")}'`);
      });

      if (this.byId('chkRelease')?.getSelected())  parts.push('ReleaseIsNotCompleted eq true');
      if (this.byId('chkDelivery')?.getSelected()) parts.push('IsCompletelyDelivered eq false');
      if (this.byId('chkInvoice')?.getSelected())  parts.push('InvoiceIsExpected eq true and IsFinallyInvoiced eq false');

      return parts.join(' and ');
    },

    // ── Data load ─────────────────────────────────────────────────

    async _load() {
      const table = this.byId('poTable');
      if (table) table.setBusy(true);

      try {
        const s    = this.getOwnerComponent().getModel('state');
        const raw  = await Api.purchaseOrderItems({
          $filter:  this._buildFilter(),
          $top:     this._pageSize,
          $skip:    this._skip,
          $orderby: `${s.getProperty('/dateField')} desc`,
          $select:  'PurchaseOrder,PurchaseOrderItem,CompanyCode,Plant,PurchasingOrganization,PurchasingGroup,Supplier,MaterialGroup,NetAmount,DocumentCurrency,CreationDate,ReleaseIsNotCompleted,IsCompletelyDelivered,IsFinallyInvoiced'
        });

        const rows = raw?.value ?? raw ?? [];
        this.getView().getModel().setProperty('/items', rows);

        // Update pagination controls
        const page = Math.floor(this._skip / this._pageSize) + 1;
        this.byId('pageLabel')?.setText(`Page ${page}  (${this._skip + 1}–${this._skip + rows.length})`);
        this.byId('btnPrev')?.setEnabled(this._skip > 0);
        this.byId('btnNext')?.setEnabled(rows.length === this._pageSize);
        this.byId('rowCount')?.setText(`${rows.length} items shown`);

      } catch (e) {
        sap.m.MessageToast.show('Load failed: ' + e.message);
      } finally {
        if (table) table.setBusy(false);
      }
    },

    // ── CSV Export ────────────────────────────────────────────────

    async onExportCSV() {
      const btn = this.byId ? null : null; // no direct ref needed
      sap.m.MessageToast.show('Preparing export…');
      try {
        const s   = this.getOwnerComponent().getModel('state');
        const csv = await Api.exportPOItems({
          dateFrom:  s.getProperty('/dateFrom'),
          dateTo:    s.getProperty('/dateTo'),
          dateField: s.getProperty('/dateField'),
          filters:   '{}',
          maxRows:   5000
        });
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url  = URL.createObjectURL(blob);
        const a    = document.createElement('a');
        a.href     = url;
        a.download = `SpendLens_${new Date().toISOString().slice(0,10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      } catch (e) {
        sap.m.MessageBox.error('Export failed: ' + e.message);
      }
    }
  });
});
