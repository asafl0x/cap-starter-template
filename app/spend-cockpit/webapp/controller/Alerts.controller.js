sap.ui.define([
  'sap/ui/core/mvc/Controller',
  'sap/ui/model/json/JSONModel',
  'spendlens/cockpit/lib/ApiClient',
  'spendlens/cockpit/lib/Formatters'
], function (Controller, JSONModel, Api, Fmt) {
  'use strict';

  return Controller.extend('spendlens.cockpit.controller.Alerts', {

    fmt: { date: v => Fmt.date(v), threshold: (val, cur) => Fmt.compact(val, cur) },

    onInit() {
      this.getView().setModel(new JSONModel({ alerts: [], history: [] }));

      this.getOwnerComponent().getRouter()
        .attachRouteMatched(evt => {
          if (evt.getParameter('name') === 'alerts') this._load();
        }, this);
    },

    async _load() {
      await Promise.all([this._loadAlerts(), this._loadHistory()]);
    },

    async _loadAlerts() {
      const list = this.byId('alertList');
      if (list) list.setBusy(true);
      try {
        const rows = await Api.getAlerts();
        this.getView().getModel().setProperty('/alerts', rows);
      } catch (e) {
        sap.m.MessageToast.show('Failed to load alerts: ' + e.message);
      } finally {
        if (list) list.setBusy(false);
      }
    },

    async _loadHistory() {
      const list = this.byId('historyList');
      if (list) list.setBusy(true);
      try {
        const rows = await Api.getAlertHistory();
        this.getView().getModel().setProperty('/history', rows);
      } catch (e) {
        console.warn('History load:', e.message);
      } finally {
        if (list) list.setBusy(false);
      }
    },

    onNewAlert()    { this.byId('newAlertPanel')?.setVisible(true);  },
    onCancelAlert() { this.byId('newAlertPanel')?.setVisible(false); this._clearForm(); },

    async onSaveAlert() {
      const name      = this.byId('fAlertName')?.getValue()?.trim();
      const threshold = parseFloat(this.byId('fAlertThreshold')?.getValue());
      if (!name || isNaN(threshold)) {
        sap.m.MessageToast.show('Please fill in Name and Threshold.');
        return;
      }
      try {
        await Api.createAlert({
          name,
          metric:         this.byId('fAlertMetric')?.getSelectedKey(),
          thresholdValue: threshold,
          operator:       this.byId('fAlertOperator')?.getSelectedKey(),
          scopeDimension: this.byId('fAlertDim')?.getSelectedKey() || null,
          scopeValue:     this.byId('fAlertDimVal')?.getValue()?.trim() || null,
          period:         this.byId('fAlertPeriod')?.getSelectedKey(),
          notifyEmail:    this.byId('fAlertEmail')?.getValue()?.trim() || null,
          isActive:       true
        });
        this.byId('newAlertPanel').setVisible(false);
        this._clearForm();
        await this._loadAlerts();
      } catch (e) {
        sap.m.MessageBox.error('Save failed: ' + e.message);
      }
    },

    async onToggleAlert(evt) {
      const ctx     = evt.getSource().getBindingContext();
      const item    = ctx?.getObject();
      if (!item) return;
      try {
        await Api.updateAlert(item.ID, { isActive: !item.isActive });
        await this._loadAlerts();
      } catch (e) {
        sap.m.MessageToast.show('Update failed: ' + e.message);
      }
    },

    async onDeleteAlert(evt) {
      const ctx  = evt.getSource().getBindingContext();
      const item = ctx?.getObject();
      if (!item) return;
      sap.m.MessageBox.confirm(`Delete alert "${item.name}"?`, {
        onClose: async action => {
          if (action !== sap.m.MessageBox.Action.OK) return;
          try {
            await Api.deleteAlert(item.ID);
            await this._loadAlerts();
          } catch (e) {
            sap.m.MessageBox.error('Delete failed: ' + e.message);
          }
        }
      });
    },

    async onEvaluate() {
      try {
        await Api.evaluateAlerts();
        sap.m.MessageToast.show('Evaluation complete.');
        await this._load();
      } catch (e) {
        sap.m.MessageBox.error('Evaluation failed: ' + e.message);
      }
    },

    async onDismiss(evt) {
      const ctx  = evt.getSource().getBindingContext();
      const item = ctx?.getObject();
      if (!item) return;
      try {
        await Api.dismissAlert(item.alert_ID || item.ID);
        await this._loadHistory();
      } catch (e) {
        sap.m.MessageToast.show('Dismiss failed: ' + e.message);
      }
    },

    _clearForm() {
      ['fAlertName','fAlertThreshold','fAlertDimVal','fAlertEmail']
        .forEach(id => this.byId(id)?.setValue(''));
    }
  });
});
