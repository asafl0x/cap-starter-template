sap.ui.define([
  'sap/ui/core/mvc/Controller'
], function (Controller) {
  'use strict';

  return Controller.extend('starter.controller.App', {
    onInit: function () {
      const router = this.getOwnerComponent().getRouter();
      router.attachRouteMatched(this._onRouteMatched, this);
    },

    onToggleSideNav: function () {
      const model = this.getOwnerComponent().getModel('app');
      model.setProperty('/sideExpanded', !model.getProperty('/sideExpanded'));
    },

    onNavItemSelect: function (event) {
      const key = event.getParameter('item').getKey();
      this.getOwnerComponent().getRouter().navTo(key);
    },

    _onRouteMatched: function (event) {
      const routeName = event.getParameter('name');
      this.getOwnerComponent().getModel('app').setProperty('/selectedRoute', routeName);
    }
  });
});
