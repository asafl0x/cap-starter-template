sap.ui.define([
  'sap/ui/core/UIComponent',
  'sap/ui/model/json/JSONModel'
], function (UIComponent, JSONModel) {
  'use strict';

  return UIComponent.extend('starter.Component', {
    metadata: {
      manifest: 'json'
    },

    init: function () {
      UIComponent.prototype.init.apply(this, arguments);

      const appModel = new JSONModel({
        appTitle: 'ASAPIO CAP Starter',
        logoText: 'ASAPIO',
        sideExpanded: true,
        selectedRoute: 'home',
        currentUser: '',
        isAdmin: false
      });

      this.setModel(appModel, 'app');
      this.getRouter().initialize();
    }
  });
});
