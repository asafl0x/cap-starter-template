sap.ui.define([
  'sap/ui/core/mvc/Controller',
  'spendlens/cockpit/lib/DateHelper'
], function (Controller, DateHelper) {
  'use strict';

  return Controller.extend('spendlens.cockpit.controller.App', {

    onInit() {
      const router = this.getOwnerComponent().getRouter();
      router.attachRouteMatched(this._onRouteMatched, this);

      // Sync alert badge text on state model change
      const state = this._state();
      state.attachPropertyChange(evt => {
        if (evt.getParameter('path') === '/alertCount') {
          this._syncAlertBadge(state.getProperty('/alertCount'));
        }
      });

    },

    _state() {
      return this.getOwnerComponent().getModel('state');
    },

    // ── Routing ──────────────────────────────────────────────────

    _onRouteMatched(evt) {
      const name = evt.getParameter('name');
      const nav  = this.byId('sideNav');
      if (nav) {
        // Select matching nav item
        const list = nav.getItem();
        list?.getItems()?.forEach(item => {
          if (item.getKey() === name) list.setSelectedItem(item);
        });
      }
    },

    onNavItemSelect(evt) {
      const key = evt.getParameter('item').getKey();
      if (key === 'settings') {
        window.location.href = '/config/index.html';
        return;
      }
      this.getOwnerComponent().getRouter().navTo(key);
    },

    onAlertNavPress() {
      this.getOwnerComponent().getRouter().navTo('alerts');
    },

    onToggleSideNav() {
      const page = this.byId('toolPage');
      if (page) page.setSideExpanded(!page.getSideExpanded());
    },

    // ── Date filter ───────────────────────────────────────────────

    onDatePresetChange(evt) {
      const preset = evt.getSource().getSelectedKey();
      const state  = this._state();
      state.setProperty('/datePreset', preset);

      if (preset !== 'CUSTOM') {
        const { dateFrom, dateTo } = DateHelper.resolve(preset);
        state.setProperty('/dateFrom', dateFrom);
        state.setProperty('/dateTo',   dateTo);
        this._broadcast();
      }
    },

    onCustomDateChange() {
      const from = this.byId('dpFrom')?.getDateValue();
      const to   = this.byId('dpTo')?.getDateValue();
      if (from && to && from <= to) {
        const state = this._state();
        state.setProperty('/dateFrom', DateHelper.fmt(from));
        state.setProperty('/dateTo',   DateHelper.fmt(to));
        this._broadcast();
      }
    },

    onDateFieldChange(evt) {
      const key = evt.getSource().getSelectedKey();
      this._state().setProperty('/dateField', key);
      this._broadcast();
    },

    _broadcast() {
      sap.ui.getCore().getEventBus().publish('spendlens', 'filtersChanged', {});
    },

    _syncAlertBadge(count) {
      const btn = this.byId('alertBtn');
      if (!btn) return;
      btn.setText(count > 0 ? String(count > 99 ? '99+' : count) : '');
      btn.setType(count > 0 ? 'Emphasized' : 'Transparent');
    }
  });
});
