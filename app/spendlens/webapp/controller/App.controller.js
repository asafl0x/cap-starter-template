sap.ui.define([
  'sap/ui/core/mvc/Controller',
  'sap/ui/core/ListItem',
  'spendlens/app/lib/DateHelper',
  'spendlens/app/lib/ApiClient'
], function (Controller, ListItem, DateHelper, Api) {
  'use strict';

  const DIM_LABELS = {
    CompanyCode:            'Company Code',
    Plant:                  'Plant',
    PurchasingOrganization: 'Purch. Org',
    PurchasingGroup:        'Purch. Group',
    MaterialGroup:          'Material Group',
    PurchaseOrderType:      'PO Type',
    Supplier:               'Supplier',
    Requestor:              'Requestor',
  };

  const MCB_MAP = {
    CompanyCode:            'mcbCompanyCode',
    Plant:                  'mcbPlant',
    PurchasingOrganization: 'mcbPurchasingOrg',
    PurchasingGroup:        'mcbPurchasingGroup',
    MaterialGroup:          'mcbMaterialGroup',
    PurchaseOrderType:      'mcbPurchaseOrderType',
    Supplier:               'mcbSupplier',
    Requestor:              'mcbRequestor',
  };

  return Controller.extend('spendlens.app.controller.App', {

    onInit() {
      this._state = this.getOwnerComponent().getModel('state');
      const router = this.getOwnerComponent().getRouter();
      router.attachRouteMatched(this._onRouteMatched, this);

      // Sync UI to initial state
      const preset = this._state.getProperty('/datePreset') || 'ROLLING90D';
      this.byId('datePresetSel').setSelectedKey(preset);
      this.byId('dateFieldSel').setSelectedKey(this._state.getProperty('/dateField') || 'CreationDate');
      this._updateCustomDateVisibility(preset);

      this._loadFilterValues();
      this._loadSystemInfo();
    },

    // ── Routing ──────────────────────────────────────────────────────────────

    _onRouteMatched(evt) {
      const name = evt.getParameter('name');
      this._syncNavSelection(name);
      const filterPanel = this.byId('filterPanel');
      if (filterPanel) filterPanel.setVisible(name !== 'settings');
    },

    _syncNavSelection(routeName) {
      const nav = this.byId('sideNav');
      if (!nav) return;
      const trySelect = (list) => {
        if (!list) return;
        list.getItems().forEach(item => {
          if (item.getKey() === routeName) list.setSelectedItem(item);
        });
      };
      trySelect(nav.getItem());
      trySelect(nav.getFixedItem());
    },

    onNavItemSelect(evt) {
      const key = evt.getParameter('item').getKey();
      const router = this.getOwnerComponent().getRouter();
      if (key === 'pomonitor') {
        router.navTo('pomonitor', { '?query': {} });
      } else {
        router.navTo(key);
      }
    },

    onToggleSideNav() {
      const page = this.byId('toolPage');
      page.setSideExpanded(!page.getSideExpanded());
    },

    onAlertsPress() {
      this.getOwnerComponent().getRouter().navTo('alerts');
    },

    // ── Filter values ─────────────────────────────────────────────────────────

    async _loadFilterValues() {
      try {
        const dateFrom  = this._state.getProperty('/dateFrom');
        const dateTo    = this._state.getProperty('/dateTo');
        const dateField = this._state.getProperty('/dateField');
        const fv = await Api.filterValues({ dateFrom, dateTo, dateField });
        this._populateMCBs(fv);
      } catch (e) {
        console.warn('Filter values load failed', e);
      }
    },

    _populateMCBs(fv) {
      // Plain string arrays → key=value, text=value
      const populateStrings = (id, arr) => {
        const mcb = this.byId(id);
        if (!mcb) return;
        mcb.destroyItems();
        (arr || []).forEach(v => {
          if (v != null && v !== '') mcb.addItem(new ListItem({ key: String(v), text: String(v) }));
        });
      };
      // PartnerEntry arrays [{id, name}] → key=id, text="id – name" (or just id if no name)
      const populatePartners = (id, arr) => {
        const mcb = this.byId(id);
        if (!mcb) return;
        mcb.destroyItems();
        (arr || []).forEach(({ id: pId, name }) => {
          if (!pId) return;
          const text = name && name !== pId ? `${pId} – ${name}` : pId;
          mcb.addItem(new ListItem({ key: pId, text }));
        });
      };
      populateStrings('mcbCompanyCode',       fv.companyCodes);
      populateStrings('mcbPlant',             fv.plants);
      populateStrings('mcbPurchasingOrg',     fv.purchasingOrgs);
      populateStrings('mcbPurchasingGroup',   fv.purchasingGroups);
      populateStrings('mcbMaterialGroup',     fv.materialGroups);
      populateStrings('mcbPurchaseOrderType', fv.purchaseOrderTypes);
      populatePartners('mcbSupplier',         fv.suppliers);
      populatePartners('mcbRequestor',        fv.requestors);
    },

    // ── Date preset ───────────────────────────────────────────────────────────

    onDatePresetChange(evt) {
      const preset = evt.getParameter('selectedItem').getKey();
      this._state.setProperty('/datePreset', preset);
      this._updateCustomDateVisibility(preset);
      if (preset !== 'CUSTOM') {
        const { dateFrom, dateTo } = DateHelper.resolve(preset);
        this._state.setProperty('/dateFrom', dateFrom);
        this._state.setProperty('/dateTo',   dateTo);
        this._loadFilterValues();
        this._applyFilters();
      }
    },

    _updateCustomDateVisibility(preset) {
      const isCustom = preset === 'CUSTOM';
      this.byId('dpFrom').setVisible(isCustom);
      this.byId('dpTo').setVisible(isCustom);
      if (isCustom) {
        const from = this._state.getProperty('/dateFrom');
        const to   = this._state.getProperty('/dateTo');
        if (from) this.byId('dpFrom').setValue(from);
        if (to)   this.byId('dpTo').setValue(to);
      }
    },

    onCustomDateChange() {
      const from = this.byId('dpFrom').getDateValue();
      const to   = this.byId('dpTo').getDateValue();
      if (from && to) {
        const fmtLocal = d => [
          d.getFullYear(),
          String(d.getMonth() + 1).padStart(2, '0'),
          String(d.getDate()).padStart(2, '0')
        ].join('-');
        this._state.setProperty('/dateFrom', fmtLocal(from));
        this._state.setProperty('/dateTo',   fmtLocal(to));
        this._loadFilterValues();
      }
    },

    onFilterChange() {
      this._state.setProperty('/dateField', this.byId('dateFieldSel').getSelectedKey());
    },

    onApplyFilters() {
      this._applyFilters();
    },

    onClearFilters() {
      const { dateFrom, dateTo } = DateHelper.resolve('ROLLING90D');
      this._state.setProperty('/datePreset', 'ROLLING90D');
      this._state.setProperty('/dateFrom',   dateFrom);
      this._state.setProperty('/dateTo',     dateTo);
      this._state.setProperty('/dateField',  'CreationDate');
      this._state.setProperty('/activeFilters', {
        CompanyCode: [], Plant: [], PurchasingOrganization: [], PurchasingGroup: [],
        MaterialGroup: [], PurchaseOrderType: [], Supplier: [], Requestor: [],
      });
      this.byId('datePresetSel').setSelectedKey('ROLLING90D');
      this.byId('dateFieldSel').setSelectedKey('CreationDate');
      Object.values(MCB_MAP).forEach(id => {
        const m = this.byId(id);
        if (m) m.setSelectedKeys([]);
      });
      this._updateCustomDateVisibility('ROLLING90D');
      this._renderFilterChips();
      this._fireFiltersChanged();
    },

    _applyFilters() {
      const getKeys = id => {
        const m = this.byId(id);
        return m ? m.getSelectedKeys() : [];
      };
      this._state.setProperty('/dateField', this.byId('dateFieldSel').getSelectedKey());
      this._state.setProperty('/activeFilters', {
        CompanyCode:            getKeys('mcbCompanyCode'),
        Plant:                  getKeys('mcbPlant'),
        PurchasingOrganization: getKeys('mcbPurchasingOrg'),
        PurchasingGroup:        getKeys('mcbPurchasingGroup'),
        MaterialGroup:          getKeys('mcbMaterialGroup'),
        PurchaseOrderType:      getKeys('mcbPurchaseOrderType'),
        Supplier:               getKeys('mcbSupplier'),
        Requestor:              getKeys('mcbRequestor'),
      });
      this._renderFilterChips();
      this._fireFiltersChanged();
    },

    // ── Filter chips ──────────────────────────────────────────────────────────

    _renderFilterChips() {
      const container = document.getElementById('sl-filter-chips');
      if (!container) return;
      const af = this._state.getProperty('/activeFilters') || {};
      const chips = [];
      Object.entries(af).forEach(([dim, vals]) => {
        const mcbId = MCB_MAP[dim];
        (vals || []).forEach(v => {
          // Show MCB item text; reformat "ID – Name" → "Name (ID)" for partner entries
          let display = v;
          if (mcbId) {
            const mcb = this.byId(mcbId);
            const item = mcb && mcb.getItems().find(i => i.getKey() === v);
            if (item) {
              const text = item.getText();
              const sep = text.indexOf(' – ');
              display = sep >= 0
                ? `${text.slice(sep + 3)} (${text.slice(0, sep)})`
                : text;
            }
          }
          chips.push(`<span class="sl-filter-chip" role="status">${DIM_LABELS[dim] || dim}: <strong>${display}</strong>
            <button type="button" aria-label="Remove filter ${DIM_LABELS[dim] || dim} ${v}"
              onclick="sap.ui.getCore().byId('app---app--filterChipsHtml').getParent().getParent().getParent().getController()._removeChip('${dim}','${v}')">×</button></span>`);
        });
      });
      container.innerHTML = chips.join('');
    },

    _removeChip(dim, val) {
      const current = (this._state.getProperty(`/activeFilters/${dim}`) || []).filter(k => k !== val);
      this._state.setProperty(`/activeFilters/${dim}`, current);
      const mcb = this.byId(MCB_MAP[dim]);
      if (mcb) mcb.setSelectedKeys(current);
      this._renderFilterChips();
      this._fireFiltersChanged();
    },

    // ── System info ───────────────────────────────────────────────────────────

    async _loadSystemInfo() {
      try {
        const info = await Api.systemInfo();
        const state = this._state;
        state.setProperty('/destinationName',    info.destinationName || '—');
        state.setProperty('/requestCountDisplay',
          `${info.requestCountToday ?? 0} API calls today`);
        const ok = info.status === 'connected';
        const clientLabel = info.sapClient ? ` Client ${info.sapClient}` : '';
        state.setProperty('/destinationName', `${info.destinationName || '—'}${clientLabel}`);
        state.setProperty('/sysState',   ok ? 'Success' : info.status === 'error' ? 'Error' : 'None');
        state.setProperty('/sysIcon',    ok ? 'sap-icon://connected' : info.status === 'error' ? 'sap-icon://disconnected' : 'sap-icon://question-mark');
        state.setProperty('/sysTooltip', `${info.destinationName}${clientLabel} · ${info.status} · ${info.requestCountSession} calls this session`);
      } catch (e) {
        console.warn('SystemInfo load failed', e);
        this._state.setProperty('/sysState', 'None');
        this._state.setProperty('/destinationName', '—');
      }
      // Refresh every 60 s so the request counter stays current
      setTimeout(() => this._loadSystemInfo(), 60000);
    },

    // ── Event bus ─────────────────────────────────────────────────────────────

    _fireFiltersChanged() {
      sap.ui.getCore().getEventBus().publish('spendlens', 'filtersChanged', {
        dateFrom:      this._state.getProperty('/dateFrom'),
        dateTo:        this._state.getProperty('/dateTo'),
        dateField:     this._state.getProperty('/dateField'),
        activeFilters: this._state.getProperty('/activeFilters')
      });
    },

    /** Build filters JSON string for API calls from the current state. */
    buildFiltersParam(activeFilters) {
      const out = {};
      Object.entries(activeFilters || {}).forEach(([k, v]) => {
        if (Array.isArray(v) && v.length) out[k] = v;
      });
      return Object.keys(out).length ? JSON.stringify(out) : '';
    }
  });
});
