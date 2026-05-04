sap.ui.define([
  'sap/ui/core/UIComponent',
  'sap/ui/model/json/JSONModel',
  'spendlens/cockpit/lib/DateHelper',
], function (UIComponent, JSONModel, DateHelper) {
  'use strict';

  return UIComponent.extend('spendlens.cockpit.Component', {
    metadata: { manifest: 'json' },

    init() {
      UIComponent.prototype.init.apply(this, arguments);

      // Global state model — shared across all views
      const { dateFrom, dateTo } = DateHelper.resolve('ROLLING90D');
      const state = new JSONModel({
        datePreset:   'ROLLING90D',
        dateFrom,
        dateTo,
        dateField:    'CreationDate',
        filters:      '{}',
        alertCount:   0,
        isBusy:       false,
        // Org filter state
        companyCode:      '',
        purchasingOrg:    '',
        purchasingGroup:  '',
        plant:            '',
        supplier:         '',
        materialGroup:    '',
      });
      state.setSizeLimit(100000);
      this.setModel(state, 'state');

      this.getRouter().initialize();

      // Poll alert count every 60 seconds
      this._pollAlerts();
      this._alertTimer = setInterval(() => this._pollAlerts(), 60000);
    },

    destroy() {
      if (this._alertTimer) clearInterval(this._alertTimer);
      UIComponent.prototype.destroy.apply(this, arguments);
    },

    async _pollAlerts() {
      try {
        const res = await fetch('/spend/AlertCount()');
        if (res.ok) {
          const json = await res.json();
          this.getModel('state').setProperty('/alertCount', json?.value ?? json ?? 0);
        }
      } catch { /* silent */ }
    },
  });
});
