// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
sap.ui.define([
  'sap/ui/core/mvc/Controller',
  'sap/ui/core/ListItem',
  'spendlens/app/lib/DateHelper',
  'spendlens/app/lib/ApiClient',
  'spendlens/app/lib/Labels'
], function (Controller, ListItem, DateHelper, Api, Labels) {
  'use strict';

  const DIM_LABELS = {
    CompanyCode:            'Company Code',
    Plant:                  'Plant',
    PurchasingOrganization: 'Purch. Org',
    PurchasingGroup:        'Purch. Group',
    MaterialGroup:          'Material Group',
    PurchaseOrderType:      'PO Type',
    Supplier:               'Supplier',
    RequisitionerName:      'Requestor',
  };

  const MCB_MAP = {
    CompanyCode:            'mcbCompanyCode',
    Plant:                  'mcbPlant',
    PurchasingOrganization: 'mcbPurchasingOrg',
    PurchasingGroup:        'mcbPurchasingGroup',
    MaterialGroup:          'mcbMaterialGroup',
    PurchaseOrderType:      'mcbPurchaseOrderType',
    Supplier:               'mcbSupplier',
    RequisitionerName:      'mcbRequestor',
  };

  return Controller.extend('spendlens.app.controller.App', {

    onInit() {
      this._state = this.getOwnerComponent().getModel('state');
      const router = this.getOwnerComponent().getRouter();

      // Global nav helper used by dynamically-rendered HTML across all views
      window.sl_navTo = (target) => {
        const [route, qstr] = target.split('?');
        const query = {};
        if (qstr) qstr.split('&').forEach(p => { const [k, v] = p.split('='); if (k) query[decodeURIComponent(k)] = decodeURIComponent(v || ''); });
        if (route === 'pomonitor' || route === 'suppliers') {
          router.navTo(route, { '?query': query });
        } else {
          router.navTo(route);
        }
      };
      // Global filter chip remove helper — avoids fragile SAPUI5 parent-chain traversal
      window.sl_removeChip = (dim, val) => this._removeChip(dim, val);
      router.attachRouteMatched(this._onRouteMatched, this);

      // Restore filter expansion state from localStorage
      this._filterExpanded = localStorage.getItem('sl_filter_expanded') === 'true';

      // Sync UI to initial state
      const preset = this._state.getProperty('/datePreset') || 'ROLLING90D';
      this.byId('datePresetSel').setSelectedKey(preset);
      this.byId('dateFieldSel').setSelectedKey(this._state.getProperty('/dateField') || 'CreationDate');
      this._updateCustomDateVisibility(preset);

      this._refreshPresetSel();
      const filterPanel = this.byId('filterPanel');
      if (filterPanel) filterPanel.setVisible(this._filterExpanded);
      this._updateFilterToggleBtn();
      this._loadFilterValues();
      this._loadSystemInfo();
      this._initLabels();
    },

    // ── Routing ──────────────────────────────────────────────────────────────

    _onRouteMatched(evt) {
      const name = evt.getParameter('name');
      this._syncNavSelection(name);
      const noFilter = name === 'settings' || name === 'alerts' || name === 'admin' || name === 'help' || name === 'audit';
      const filterArea = this.byId('filterArea');
      if (filterArea) filterArea.setVisible(!noFilter);
      // Collapse MCB panel on every nav to avoid stale expanded state on new routes
      const filterPanel = this.byId('filterPanel');
      if (filterPanel && !this._filterExpanded) filterPanel.setVisible(false);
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

    formatAlertCount(n) {
      return n > 0 ? String(n) : '';
    },

    onAlertsPress() {
      this.getOwnerComponent().getRouter().navTo('alerts');
    },

    onToggleSearch() {
      const inp = this.byId('globalSearchInput');
      if (!inp) return;
      const visible = !inp.getVisible();
      inp.setVisible(visible);
      if (visible) {
        setTimeout(() => inp.focus(), 50);
      }
    },

    onGlobalSearch(evt) {
      const q = (evt.getParameter('query') || this.byId('globalSearchInput')?.getValue() || '').trim();
      if (!q) return;
      this.byId('globalSearchInput').setVisible(false);
      const router = this.getOwnerComponent().getRouter();
      router.navTo('pomonitor', { '?query': { search: q } });
    },

    // ── Filter values ─────────────────────────────────────────────────────────

    async _loadFilterValues() {
      try {
        const dateFrom  = this._state.getProperty('/dateFrom');
        const dateTo    = this._state.getProperty('/dateTo');
        const dateField = this._state.getProperty('/dateField');
        const fv = await Api.filterValues({ dateFrom, dateTo, dateField });
        this._lastFilterValues = fv;
        this._populateMCBs(fv);
      } catch (e) {
        console.warn('Filter values load failed', e);
      }
    },

    _populateMCBs(fv) {
      // Plain string arrays → key=value, text=value (with org-unit label if configured)
      const populateStrings = (id, arr, dimType) => {
        const mcb = this.byId(id);
        if (!mcb) return;
        mcb.destroyItems();
        (arr || []).forEach(v => {
          if (v == null || v === '') return;
          const s = String(v);
          const label = dimType ? Labels.get(dimType, s) : null;
          const text = label ? `${s} – ${label}` : s;
          mcb.addItem(new ListItem({ key: s, text }));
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
      populateStrings('mcbCompanyCode',       fv.companyCodes,      'CompanyCode');
      populateStrings('mcbPlant',             fv.plants,            'Plant');
      populateStrings('mcbPurchasingOrg',     fv.purchasingOrgs,    'PurchasingOrganization');
      populateStrings('mcbPurchasingGroup',   fv.purchasingGroups,  'PurchasingGroup');
      populateStrings('mcbMaterialGroup',     fv.materialGroups,    null);
      populateStrings('mcbPurchaseOrderType', fv.purchaseOrderTypes, null);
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
        MaterialGroup: [], PurchaseOrderType: [], Supplier: [], RequisitionerName: [],
      });
      this.byId('datePresetSel').setSelectedKey('ROLLING90D');
      this.byId('dateFieldSel').setSelectedKey('CreationDate');
      Object.values(MCB_MAP).forEach(id => {
        const m = this.byId(id);
        if (m) m.setSelectedKeys([]);
      });
      this._updateCustomDateVisibility('ROLLING90D');
      this._renderFilterChips();
      this._updateFilterToggleBtn();
      this._fireFiltersChanged();
    },

    onToggleFilters() {
      this._filterExpanded = !this._filterExpanded;
      localStorage.setItem('sl_filter_expanded', String(this._filterExpanded));
      const panel = this.byId('filterPanel');
      if (panel) panel.setVisible(this._filterExpanded);
      this._updateFilterToggleBtn();
    },

    onSavePreset() {
      const name = window.prompt('Preset name:');
      if (!name || !name.trim()) return;
      const presets = this._loadPresets();
      const entry = {
        name: name.trim(),
        datePreset:    this._state.getProperty('/datePreset'),
        dateFrom:      this._state.getProperty('/dateFrom'),
        dateTo:        this._state.getProperty('/dateTo'),
        dateField:     this._state.getProperty('/dateField'),
        activeFilters: this._state.getProperty('/activeFilters'),
      };
      // Replace existing preset with same name
      const idx = presets.findIndex(p => p.name === entry.name);
      if (idx >= 0) presets[idx] = entry; else presets.push(entry);
      localStorage.setItem('sl_filter_presets', JSON.stringify(presets));
      this._refreshPresetSel();
    },

    onPresetChange(evt) {
      const key = evt.getParameter('selectedItem') && evt.getParameter('selectedItem').getKey();
      if (!key) return;
      const presets = this._loadPresets();
      const p = presets.find(pr => pr.name === key);
      if (!p) return;
      // Apply preset to state
      this._state.setProperty('/datePreset', p.datePreset || 'ROLLING90D');
      this._state.setProperty('/dateFrom',   p.dateFrom);
      this._state.setProperty('/dateTo',     p.dateTo);
      this._state.setProperty('/dateField',  p.dateField || 'CreationDate');
      this._state.setProperty('/activeFilters', p.activeFilters || {});
      this.byId('datePresetSel').setSelectedKey(p.datePreset || 'ROLLING90D');
      this.byId('dateFieldSel').setSelectedKey(p.dateField || 'CreationDate');
      this._updateCustomDateVisibility(p.datePreset || 'ROLLING90D');
      // Sync MCB selections
      const af = p.activeFilters || {};
      Object.entries(MCB_MAP).forEach(([dim, mcbId]) => {
        const mcb = this.byId(mcbId);
        if (mcb) mcb.setSelectedKeys(af[dim] || []);
      });
      this._renderFilterChips();
      this._fireFiltersChanged();
    },

    _loadPresets() {
      try { return JSON.parse(localStorage.getItem('sl_filter_presets') || '[]'); }
      catch { return []; }
    },

    _refreshPresetSel() {
      const sel = this.byId('presetSel');
      if (!sel) return;
      sel.destroyItems();
      this._loadPresets().forEach(p => {
        sel.addItem(new ListItem({ key: p.name, text: p.name }));
      });
    },

    _updateFilterToggleBtn() {
      const btn = this.byId('btnFilterToggle');
      if (!btn) return;
      const af = this._state.getProperty('/activeFilters') || {};
      const count = Object.values(af).reduce((s, v) => s + (Array.isArray(v) ? v.length : 0), 0);
      const label = count > 0 ? `Filters (${count})` : 'Filters';
      btn.setText(label);
      btn.setType(this._filterExpanded ? 'Emphasized' : 'Transparent');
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
        RequisitionerName:      getKeys('mcbRequestor'),
      });
      this._renderFilterChips();
      this._updateFilterToggleBtn();
      this._fireFiltersChanged();
    },

    // ── Filter chips ──────────────────────────────────────────────────────────

    _renderFilterChips() {
      const container = document.getElementById('sl-filter-chips');
      if (!container) return;
      const af = this._state.getProperty('/activeFilters') || {};
      const chips = [];
      const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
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
          // If no MCB text found, try org-unit labels
          if (display === v) {
            const labeled = Labels.display(dim, v);
            if (labeled !== v) display = labeled;
          }
          chips.push(`<span class="sl-filter-chip" role="status">${esc(DIM_LABELS[dim] || dim)}: <strong>${esc(display)}</strong>
            <button type="button" aria-label="Remove filter ${esc(DIM_LABELS[dim] || dim)} ${esc(v)}"
              onclick="window.sl_removeChip(${JSON.stringify(dim)},${JSON.stringify(v)})">×</button></span>`);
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
      this._updateFilterToggleBtn();
      this._fireFiltersChanged();
    },

    async _initLabels() {
      try {
        const cfg = await Api.getConfig();
        Labels.init(cfg);
        // Re-populate MCBs with label names now that labels are loaded
        if (this._lastFilterValues) this._populateMCBs(this._lastFilterValues);
      } catch (e) {
        console.warn('Labels init failed', e);
      }
    },

    // ── System info ───────────────────────────────────────────────────────────

    onRefresh() {
      Api.setForceRefresh();
      const btn = this.byId('btnRefresh');
      if (btn) { btn.setEnabled(false); setTimeout(() => btn.setEnabled(true), 12000); }
      this._fireFiltersChanged();
    },

    async _loadSystemInfo() {
      try {
        const info = await Api.systemInfo();
        const state = this._state;
        const ok = info.status === 'connected';
        const clientLabel = info.sapClient ? ` Client ${info.sapClient}` : '';
        state.setProperty('/destinationName', `${info.destinationName || '—'}${clientLabel}`);
        state.setProperty('/sysState',     ok ? 'Success' : info.status === 'error' ? 'Error' : 'None');
        state.setProperty('/sysIcon',      ok ? 'sap-icon://connected' : info.status === 'error' ? 'sap-icon://disconnected' : 'sap-icon://question-mark');
        state.setProperty('/sysIconColor', ok ? '#38A169' : info.status === 'error' ? '#BB0000' : 'rgba(255,255,255,0.5)');
        state.setProperty('/sysTooltip',   `${info.destinationName}${clientLabel} · ${info.status} · ${info.requestCountSession} calls this session`);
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
