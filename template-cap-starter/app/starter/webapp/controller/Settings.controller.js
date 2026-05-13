sap.ui.define([
  'sap/ui/core/mvc/Controller',
  'sap/ui/model/json/JSONModel',
  'starter/lib/ApiClient'
], function (Controller, JSONModel, ApiClient) {
  'use strict';

  return Controller.extend('starter.controller.Settings', {
    onInit: function () {
      this.getView().setModel(new JSONModel({
        appTitle: '',
        appLogoText: '',
        destinationMode: 'auto',
        destinationName: '',
        apiBasePath: '',
        resultVisible: false,
        resultType: 'Information',
        resultText: ''
      }), 'settings');
      this._load();
    },

    _load: async function () {
      try {
        const payload = await ApiClient.loadConfig();
        const row = payload?.value?.[0] || payload;
        if (row) {
          this.getView().getModel('settings').setData({
            ...this.getView().getModel('settings').getData(),
            ...row
          });
        }
      } catch (_err) {
        this._showResult('Error', 'Could not load configuration.');
      }
    },

    onSave: async function () {
      try {
        await ApiClient.saveConfig(this.getView().getModel('settings').getData());
        this._showResult('Success', 'Configuration saved.');
      } catch (_err) {
        this._showResult('Error', 'Save failed.');
      }
    },

    onTestConnection: async function () {
      const data = this.getView().getModel('settings').getData();
      try {
        const result = await ApiClient.testConnection(data.destinationName, data.apiBasePath);
        this._showResult(result.status === 'ok' ? 'Success' : 'Error', result.message || 'Connection test completed.');
      } catch (_err) {
        this._showResult('Error', 'Connection test failed.');
      }
    },

    _showResult: function (type, text) {
      const model = this.getView().getModel('settings');
      model.setProperty('/resultVisible', true);
      model.setProperty('/resultType', type);
      model.setProperty('/resultText', text);
    }
  });
});
