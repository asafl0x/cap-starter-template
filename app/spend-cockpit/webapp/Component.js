sap.ui.define([
  'sap/ui/core/UIComponent',
  'sap/ui/model/json/JSONModel',
  'spendlens/cockpit/lib/DateHelper'
], function (UIComponent, JSONModel, DateHelper) {
  'use strict';

  return UIComponent.extend('spendlens.cockpit.Component', {
    metadata: { manifest: 'json' },

    init() {
      UIComponent.prototype.init.apply(this, arguments);

      // Global state model – date range, org filters, alert count
      const { dateFrom, dateTo } = DateHelper.resolve('ROLLING90D');
      this.setModel(new JSONModel({
        datePreset:      'ROLLING90D',
        dateFrom,
        dateTo,
        dateField:       'CreationDate',
        filters:         {},
        alertCount:      0,
        isFilterExpanded: false
      }), 'state');

      this.getRouter().initialize();
      this._pollAlerts();
      this._pollInterval = setInterval(() => this._pollAlerts(), 60000);
    },

    destroy() {
      clearInterval(this._pollInterval);
      UIComponent.prototype.destroy.apply(this, arguments);
    },

    async _pollAlerts() {
      try {
        const res = await fetch('/spend/AlertCount()');
        if (res.ok) {
          const json = await res.json();
          const cnt  = json?.value ?? json ?? 0;
          this.getModel('state').setProperty('/alertCount', cnt);
        }
      } catch { /* silent */ }
    }
  });
});
