sap.ui.define([
  'sap/ui/core/UIComponent',
  'sap/ui/model/json/JSONModel',
  'spendlens/app/lib/DateHelper'
], function (UIComponent, JSONModel, DateHelper) {
  'use strict';

  return UIComponent.extend('spendlens.app.Component', {
    metadata: { manifest: 'json' },

    init() {
      UIComponent.prototype.init.apply(this, arguments);

      const { dateFrom, dateTo } = DateHelper.resolve('ROLLING90D');

      this.setModel(new JSONModel({
        datePreset:    'ROLLING90D',
        dateFrom,
        dateTo,
        dateField:     'CreationDate',
        activeFilters: {
          CompanyCode:            [],
          PurchasingOrganization: [],
          PurchasingGroup:        [],
          Plant:                  [],
          Supplier:               [],
          MaterialGroup:          []
        },
        filterValues: {
          companyCodes:       [],
          purchasingOrgs:     [],
          purchasingGroups:   [],
          plants:             [],
          suppliers:          [],
          materialGroups:     [],
          purchaseOrderTypes: []
        },
        alertCount: 0
      }), 'state');

      this.getRouter().initialize();
      this._pollAlertCount();
      this._pollInterval = setInterval(() => this._pollAlertCount(), 60000);
    },

    destroy() {
      clearInterval(this._pollInterval);
      UIComponent.prototype.destroy.apply(this, arguments);
    },

    async _pollAlertCount() {
      try {
        const res = await fetch('/spend/AlertCount()');
        if (res.ok) {
          const j = await res.json();
          this.getModel('state').setProperty('/alertCount', j?.value ?? j ?? 0);
        }
      } catch { /* silent */ }
    }
  });
});
