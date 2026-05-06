sap.ui.define([
  'sap/ui/core/mvc/Controller',
  'sap/ui/model/json/JSONModel',
  'sap/ui/core/Fragment',
  'spendlens/cockpit/lib/ApiClient'
], function (Controller, JSONModel, Fragment, Api) {
  'use strict';

  return Controller.extend('spendlens.cockpit.controller.App', {

    onInit() {
      const router = this.getOwnerComponent().getRouter();
      router.attachRouteMatched(this._onRouteMatched, this);
      
      const alertsModel = new JSONModel({ unreadCount: 0, items: [] });
      this.getOwnerComponent().setModel(alertsModel, 'alerts');
      this._pollAlerts();
    },

    async _pollAlerts() {
      try {
        await Api.evaluateAlerts();
        const history = await Api.getAlertHistory();
        const unread = (history?.value || []).filter(a => a.isTriggered);
        const alertsModel = this.getOwnerComponent().getModel('alerts');
        alertsModel.setProperty('/items', unread);
        alertsModel.setProperty('/unreadCount', unread.length || '');
      } catch (e) {
        console.error("Alert poll failed", e);
      }
      setTimeout(() => this._pollAlerts(), 60000); // refresh every minute
    },

    async onNotificationsPress(evt) {
      const button = evt.getSource();
      if (!this._notifPopover) {
        this._notifPopover = await Fragment.load({
          name: "spendlens.cockpit.view.NotificationsPopover",
          controller: this
        });
        this.getView().addDependent(this._notifPopover);
      }
      this._pollAlerts();
      this._notifPopover.openBy(button);
    },

    async onDismissAlert(evt) {
      const item = evt.getSource();
      const ctx = item.getBindingContext('alerts');
      const alertId = ctx.getProperty('ID'); // Note ID might be lowercase id depending on CAP schema
      
      this._notifPopover.setBusy(true);
      try {
        await Api.dismissAlert(alertId);
        await this._pollAlerts();
      } catch (e) {
        sap.m.MessageToast.show("Could not dismiss alert");
      }
      this._notifPopover.setBusy(false);
    },

    onRefreshAlerts() {
      this._pollAlerts();
    },

    // ── Routing ──────────────────────────────────────────────────

    _onRouteMatched(evt) {
      const name = evt.getParameter('name');
      const nav  = this.byId('sideNav');
      if (!nav) return;
      const list = nav.getItem();
      list?.getItems()?.forEach(item => {
        if (item.getKey() === name) list.setSelectedItem(item);
      });
      // Also check fixed items (Settings)
      const fixed = nav.getFixedItem();
      fixed?.getItems()?.forEach(item => {
        if (item.getKey() === name) fixed.setSelectedItem(item);
      });
    },

    onNavItemSelect(evt) {
      const key = evt.getParameter('item').getKey();
      const router = this.getOwnerComponent().getRouter();
      
      if (key.startsWith('nav-')) {
        const state = this.getOwnerComponent().getModel('state');
        const dFrom = state.getProperty('/dateFrom');
        const dTo   = state.getProperty('/dateTo');
        const dFld  = state.getProperty('/dateField');
        const filters = state.getProperty('/activeFilters') || {};

        let label = 'All POs';
        let dim = '';
        if (key === 'nav-top-suppliers') { label = 'Top Suppliers'; dim = 'Supplier'; }
        if (key === 'nav-mat-group') { label = 'Material Groups'; dim = 'MaterialGroup'; }

        router.navTo('podrilldown', {
          '?query': {
            dim:       dim,
            val:       '',
            label:     encodeURIComponent(label),
            dateFrom:  dFrom,
            dateTo:    dTo,
            dateField: dFld,
            filters:   encodeURIComponent(JSON.stringify(filters)),
            search:    ''
          }
        });
        return;
      }
      
      router.navTo(key);
    },

    onSettingsPress() {
      this.getOwnerComponent().getRouter().navTo('settings');
    },

    onToggleSideNav() {
      const page = this.byId('toolPage');
      if (page) page.setSideExpanded(!page.getSideExpanded());
    }
  });
});
