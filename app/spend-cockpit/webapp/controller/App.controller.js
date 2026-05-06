sap.ui.define([
  'sap/ui/core/mvc/Controller'
], function (Controller) {
  'use strict';

  return Controller.extend('spendlens.cockpit.controller.App', {

    onInit() {
      const router = this.getOwnerComponent().getRouter();
      router.attachRouteMatched(this._onRouteMatched, this);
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
