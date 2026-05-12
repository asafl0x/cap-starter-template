// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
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
          Plant:                  [],
          PurchasingOrganization: [],
          PurchasingGroup:        [],
          MaterialGroup:          [],
          PurchaseOrderType:      [],
          Supplier:               [],
          Requestor:              [],
        },
        filterValues: {
          companyCodes:       [],
          plants:             [],
          purchasingOrgs:     [],
          purchasingGroups:   [],
          materialGroups:     [],
          purchaseOrderTypes: [],
          suppliers:          [],
          requestors:         [],
        },
        alertCount:            0,
        destinationName:       '—',
        requestCountDisplay:   '',
        sysState:              'None',
        sysIcon:               'sap-icon://question-mark',
        sysIconColor:          'rgba(255,255,255,0.5)',
        sysTooltip:            'Loading system info…',
      }), 'state');

      this.getRouter().initialize();
      this._pollAlertCount();
      this._pollInterval = setInterval(() => this._pollAlertCount(), 60000);

      // Immediately refresh badge count when alert polling fires
      sap.ui.getCore().getEventBus().subscribe('spendlens', 'alertCountChanged', this._pollAlertCount, this);
    },

    destroy() {
      clearInterval(this._pollInterval);
      sap.ui.getCore().getEventBus().unsubscribe('spendlens', 'alertCountChanged', this._pollAlertCount, this);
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
