// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
sap.ui.define([
  'sap/ui/core/mvc/Controller',
  'sap/ui/model/json/JSONModel',
  'spendlens/app/lib/ApiClient',
  'spendlens/app/lib/DeepLinks',
  'spendlens/app/lib/Labels'
], function (Controller, JSONModel, Api, DeepLinks, Labels) {
  'use strict';

  return Controller.extend('spendlens.app.controller.Settings', {

    onInit() {
      this._model = new JSONModel({
        destinationName: '',
        destinationMode: 'auto',
        odataPath: '/sap/opu/odata4/sap/api_purchaseorder_2/srvd_a2x/sap/purchaseorder/0001',
        testStatus: 'untested', testMessage: '', testDuration: 0, destinations: [],
        enableDeepLinks: false, deepLinkType: 'sapgui', deepLinkBaseUrl: '', sapClient: '',
        capexCategories: 'A,P,Q', orgUnitLabels: '{}'
      });
      this.getView().setModel(this._model, 'cfg');

      const router = this.getOwnerComponent().getRouter();
      router.getRoute('settings').attachPatternMatched(this._onRouteMatched, this);
    },

    _onRouteMatched: async function () {
      try {
        const dests = await Api.listDestinations();
        this._model.setProperty('/destinations', Array.isArray(dests?.value) ? dests.value : (Array.isArray(dests) ? dests : []));
      } catch { this._model.setProperty('/destinations', []); }
      this._loadDevCreds();  // load before renderPage so credentials are ready
      this._renderPage();
      this._loadConfig();
      this._loadAlertPollingStatus();
    },

    // ── Page render ────────────────────────────────────────────────────────────

    _renderPage() {
      const el = document.getElementById('sl-card-grid');
      if (!el) { setTimeout(() => this._renderPage(), 80); return; }
      el.setAttribute('data-sl-settings', '');
      el.__ctrl = this;

      el.innerHTML = `
        <div class="sl-settings-form">

          <!-- ── Settings tab bar ── -->
          <div class="sl-settings-tabs" id="sl-settings-tabs">
            <button class="sl-settings-tab sl-settings-tab-active" data-tab="conn"
              onclick="document.getElementById('sl-card-grid').__ctrl._switchTab('conn')">
              Connection Settings
            </button>
            <button class="sl-settings-tab" data-tab="user"
              onclick="document.getElementById('sl-card-grid').__ctrl._switchTab('user')">
              User Settings
            </button>
          </div>

          <!-- ── Connection Settings (Admin only) ── -->
          <div id="sl-tab-conn" class="sl-settings-tab-panel">

            <section class="sl-settings-section">
              <div class="sl-settings-section-header" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px">
                <div>
                  <div class="sl-settings-section-title">System Connection</div>
                  <div class="sl-settings-section-desc">S/4HANA destination and OData service path</div>
                </div>
                <span id="sl-conn-status-badge" class="sl-badge sl-badge-neutral">Not tested</span>
              </div>
              <div class="sl-settings-section-body">
                ${this._connectionFields()}
                ${this._statusFields()}
              </div>
            </section>

            <section class="sl-settings-section" id="sl-alert-polling-section">
              <div class="sl-settings-section-header">
                <div class="sl-settings-section-title">Spend Limit Auto-Refresh</div>
                <div class="sl-settings-section-desc">Auto-refresh schedule from active limits. Configure per-limit intervals in the Limits view.</div>
              </div>
              <div class="sl-settings-section-body" id="sl-alert-polling-body">
                <div style="color:var(--sl-text-muted);font-size:13px">Loading…</div>
              </div>
            </section>

          </div>

          <!-- ── User Settings (all users) ── -->
          <div id="sl-tab-user" class="sl-settings-tab-panel" style="display:none">

            <section class="sl-settings-section">
              <div class="sl-settings-section-header">
                <div class="sl-settings-section-title">Navigation &amp; Deep Links</div>
                <div class="sl-settings-section-desc">Direct links from PO tables to S/4HANA documents</div>
              </div>
              <div class="sl-settings-section-body">
                ${this._deepLinksFields()}
              </div>
            </section>

            <section class="sl-settings-section">
              <div class="sl-settings-section-header">
                <div class="sl-settings-section-title">CapEx / OpEx Classification</div>
                <div class="sl-settings-section-desc">Which AccountAssignmentCategory values are treated as capital expenditure (CapEx). All others are OpEx.</div>
              </div>
              <div class="sl-settings-section-body">
                ${this._capexFields()}
              </div>
            </section>

            <section class="sl-settings-section">
              <div class="sl-settings-section-header">
                <div class="sl-settings-section-title">Org-Unit Labels</div>
                <div class="sl-settings-section-desc">Configure display names for Company Codes, Plants, Purchasing Orgs, and Purchasing Groups.</div>
              </div>
              <div class="sl-settings-section-body">
                ${this._orgUnitFields()}
              </div>
            </section>

          </div>

        </div>`;

      this._bindInputs();
      this._bindDeepLinks();
    },

    _switchTab(tab) {
      document.querySelectorAll('.sl-settings-tab-panel').forEach(p => p.style.display = 'none');
      document.querySelectorAll('.sl-settings-tab').forEach(b => b.classList.remove('sl-settings-tab-active'));
      const panel = document.getElementById(`sl-tab-${tab}`);
      if (panel) panel.style.display = 'block';
      document.querySelectorAll(`.sl-settings-tab[data-tab="${tab}"]`).forEach(b => b.classList.add('sl-settings-tab-active'));
    },

    // ── Section bodies ─────────────────────────────────────────────────────────

    _connectionFields() {
      const dests    = this._model.getProperty('/destinations') || [];
      const selected = this._model.getProperty('/destinationName') || '';
      const mode     = this._model.getProperty('/destinationMode') || 'auto';
      const options  = dests.map(d => {
        const label = d.source === 'local'
          ? `${this._esc(d.name)} (local)${d.url ? ' — ' + this._esc(d.url) : ''}`
          : `${this._esc(d.name)}${d.url ? ' — ' + this._esc(d.url) : ''}`;
        const sel = d.name === selected ? ' selected' : '';
        return `<option value="${this._esc(d.name)}"${sel}>${label}</option>`;
      }).join('');
      const placeholder = `<option value="" disabled${selected ? '' : ' selected'}>— select a destination —</option>`;
      const modeAuto  = mode === 'auto'  ? ' checked' : '';
      const modeLocal = mode === 'local' ? ' checked' : '';
      const modeBtp   = mode === 'btp'   ? ' checked' : '';
      return `
        <div class="sl-form-row">
          <div class="sl-form-label">Destination Source</div>
          <div class="sl-form-control">
            <div style="display:flex;gap:16px;flex-wrap:wrap;padding-top:4px">
              <label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:13px">
                <input type="radio" name="destinationMode" value="auto" id="sl-dm-auto"${modeAuto}
                  style="accent-color:var(--sl-brand)"
                  onchange="document.getElementById('sl-card-grid').__ctrl._onModeChange('auto')"/>
                Auto-detect
              </label>
              <label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:13px">
                <input type="radio" name="destinationMode" value="local" id="sl-dm-local"${modeLocal}
                  style="accent-color:var(--sl-brand)"
                  onchange="document.getElementById('sl-card-grid').__ctrl._onModeChange('local')"/>
                Local only
              </label>
              <label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:13px">
                <input type="radio" name="destinationMode" value="btp" id="sl-dm-btp"${modeBtp}
                  style="accent-color:var(--sl-brand)"
                  onchange="document.getElementById('sl-card-grid').__ctrl._onModeChange('btp')"/>
                BTP Destination Service
              </label>
              <button type="button" class="sl-btn sl-btn-ghost" style="padding:4px 10px;font-size:12px"
                onclick="document.getElementById('sl-card-grid').__ctrl.onTestBtp()">
                Test BTP
              </button>
            </div>
            <div id="sl-btp-status" style="margin-top:6px;font-size:12px;display:none"></div>
            <div class="sl-hint">Auto-detect uses the BTP Destination Service when <code>VCAP_SERVICES</code> has bindings, otherwise falls back to <code>default-env.json</code>.</div>
          </div>
        </div>
        <div class="sl-form-row">
          <div class="sl-form-label">Destination <span class="sl-required">*</span></div>
          <div class="sl-form-control">
            <div style="display:flex;gap:8px;align-items:center">
              <select id="sl-destinationName" class="sl-input" aria-label="Destination"
                style="height:36px;cursor:pointer;flex:1">
                ${placeholder}${options}
              </select>
              <button type="button" class="sl-btn sl-btn-ghost" style="padding:4px 10px;font-size:12px;white-space:nowrap"
                onclick="document.getElementById('sl-card-grid').__ctrl._reloadDestinations()">
                ↻ Reload
              </button>
            </div>
            <div class="sl-hint">Destinations from the selected source above.</div>
          </div>
        </div>
        <div id="sl-dest-creds" style="display:none">
          <div class="sl-form-row">
            <div class="sl-form-label">Username</div>
            <div class="sl-form-control">
              <input id="sl-cred-username" class="sl-input" type="text" style="max-width:220px"
                placeholder="SAP username" autocomplete="off"/>
            </div>
          </div>
          <div class="sl-form-row">
            <div class="sl-form-label">Password</div>
            <div class="sl-form-control" style="display:flex;flex-direction:column;gap:6px">
              <input id="sl-cred-password" class="sl-input" type="password" style="max-width:220px"
                placeholder="SAP password" autocomplete="new-password"/>
              <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
                <button type="button" class="sl-btn sl-btn-ghost" style="padding:4px 12px;font-size:12px"
                  onclick="document.getElementById('sl-card-grid').__ctrl.onSaveCredentials()">
                  Save Credentials
                </button>
                <span id="sl-cred-result" style="font-size:12px"></span>
              </div>
              <div class="sl-hint">Stored in <code>default-env.json</code> (gitignored). Restart dev server after saving.</div>
            </div>
          </div>
        </div>
        <div class="sl-form-row">
          <div class="sl-form-label">OData Service Path</div>
          <div class="sl-form-control">
            <input id="sl-odataPath" class="sl-input" type="text" aria-label="OData Service Path"
              style="font-family:monospace;font-size:0.82rem"
              value="/sap/opu/odata4/sap/api_purchaseorder_2/srvd_a2x/sap/purchaseorder/0001"/>
            <div class="sl-hint">Default path for API_PURCHASEORDER_2 (OData v4). Usually unchanged.</div>
          </div>
        </div>`;
    },

    async _onModeChange(mode) {
      this._model.setProperty('/destinationMode', mode);
      try { await Api.saveConfig({ destinationMode: mode }); } catch { /* best-effort */ }
      await this._reloadDestinations();
    },

    async _reloadDestinations() {
      const select = document.getElementById('sl-destinationName');
      if (select) select.disabled = true;
      try {
        const dests = await Api.listDestinations();
        this._model.setProperty('/destinations', Array.isArray(dests?.value) ? dests.value : (Array.isArray(dests) ? dests : []));
        this._rebuildDestSelect();
      } catch (e) {
        this._model.setProperty('/destinations', []);
        this._rebuildDestSelect();
      }
      if (select) select.disabled = false;
    },

    _rebuildDestSelect() {
      const select = document.getElementById('sl-destinationName');
      if (!select) return;
      const dests    = this._model.getProperty('/destinations') || [];
      const selected = this._model.getProperty('/destinationName') || '';
      const options  = dests.map(d => {
        const label = d.source === 'local'
          ? `${this._esc(d.name)} (local)${d.url ? ' — ' + this._esc(d.url) : ''}`
          : `${this._esc(d.name)}${d.url ? ' — ' + this._esc(d.url) : ''}`;
        const sel = d.name === selected ? ' selected' : '';
        return `<option value="${this._esc(d.name)}"${sel}>${label}</option>`;
      }).join('');
      const placeholder = `<option value="" disabled${selected ? '' : ' selected'}>— select a destination —</option>`;
      select.innerHTML = placeholder + options;
    },

    async onTestBtp() {
      const statusEl = document.getElementById('sl-btp-status');
      if (statusEl) { statusEl.style.display = 'block'; statusEl.textContent = '⏳ Testing BTP Destination Service…'; }
      try {
        const res = await Api.testBtpAvailability();
        const r   = res?.value ?? res;
        if (statusEl) {
          statusEl.textContent = r?.available ? `✅ ${r.message}` : `❌ ${r?.message || 'Not available'}`;
          statusEl.style.color = r?.available ? 'var(--sl-success)' : 'var(--sl-error)';
        }
      } catch (e) {
        if (statusEl) { statusEl.textContent = `❌ ${e.message}`; statusEl.style.color = 'var(--sl-error)'; }
      }
    },

    _deepLinksFields() {
      return `
        <div class="sl-form-row">
          <div class="sl-form-label">Enable Deep Links</div>
          <div class="sl-form-control">
            <label style="display:flex;align-items:center;gap:8px;cursor:pointer">
              <input type="checkbox" id="sl-enableDeepLinks" aria-label="Enable deep links"
                style="width:16px;height:16px;accent-color:var(--sl-brand);cursor:pointer"/>
              <span style="font-size:13px">Make PO numbers clickable links to S/4HANA</span>
            </label>
          </div>
        </div>
        <div id="sl-deeplink-config" style="display:none">
          <div class="sl-form-row">
            <div class="sl-form-label">Link Type</div>
            <div class="sl-form-control" style="display:flex;gap:16px;flex-wrap:wrap;padding-top:4px">
              <label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:13px">
                <input type="radio" name="deepLinkType" value="sapgui" checked id="sl-dlType-sapgui"
                  style="accent-color:var(--sl-brand)"/>
                SAP GUI for HTML (WebGUI)
              </label>
              <label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:13px">
                <input type="radio" name="deepLinkType" value="fiori" id="sl-dlType-fiori"
                  style="accent-color:var(--sl-brand)"/>
                SAP Fiori Launchpad
              </label>
            </div>
          </div>
          <div class="sl-form-row">
            <div class="sl-form-label">Base URL <span class="sl-required">*</span></div>
            <div class="sl-form-control">
              <input id="sl-deepLinkBaseUrl" class="sl-input" type="text" aria-label="Base URL"
                style="font-family:monospace;font-size:0.82rem"
                placeholder="https://s4hana.example.com:8443/sap/bc/gui/sap/its/webgui"/>
              <div class="sl-hint">WebGUI: <code>https://host/sap/bc/gui/sap/its/webgui</code> &nbsp;|&nbsp; Fiori: <code>https://host/sap/bc/ui5_ui5/ui2/ushell/shells/abap/FioriLaunchpad.html</code></div>
            </div>
          </div>
          <div class="sl-form-row">
            <div class="sl-form-label">SAP Client</div>
            <div class="sl-form-control">
              <input id="sl-sapClient" class="sl-input" type="text" aria-label="SAP Client"
                style="max-width:120px" placeholder="100" maxlength="5"/>
              <div class="sl-hint">Added as <code>sap-client</code> URL parameter. Usually pre-configured in the BTP Destination.</div>
            </div>
          </div>
        </div>`;
    },

    _capexFields() {
      const cats = this._model.getProperty('/capexCategories') || 'A,P,Q';
      return `
        <div class="sl-form-row">
          <div class="sl-form-label">CapEx Categories</div>
          <div class="sl-form-control">
            <input id="sl-capexCategories" class="sl-input" type="text" value="${this._esc(cats)}"
              placeholder="A,P,Q" style="max-width:260px"
              aria-label="Comma-separated AccountAssignmentCategory codes for CapEx"/>
            <div class="sl-hint">
              Comma-separated <code>AccountAssignmentCategory</code> codes classified as CapEx.
              SAP defaults: <strong>A</strong> (Asset), <strong>P</strong> (WBS/Project), <strong>Q</strong> (Project).
              All other categories (K=Cost Center, F=Order, blank) are treated as OpEx.
            </div>
            <button class="sl-btn sl-btn-ghost" style="margin-top:8px"
              onclick="document.querySelector('[data-sl-settings]')?.__ctrl?._saveCapex()">
              Save CapEx Categories
            </button>
          </div>
        </div>`;
    },

    async _saveCapex() {
      const val = (document.getElementById('sl-capexCategories')?.value || '').trim();
      try {
        await Api.saveConfig({ capexCategories: val });
        sap.m.MessageToast.show('CapEx categories saved.');
        this._model.setProperty('/capexCategories', val);
      } catch (e) { sap.m.MessageToast.show('Save failed: ' + e.message); }
    },

    _orgUnitFields() {
      const types = ['CompanyCode','Plant','PurchasingOrganization','PurchasingGroup'];
      const rows  = this._getOrgLabelRows(this._model.getProperty('/orgUnitLabels'));
      const rowsHtml = rows.length ? rows.map(r => `
        <tr>
          <td>${this._esc(r.type)}</td><td>${this._esc(r.id)}</td><td>${this._esc(r.name)}</td>
          <td><button class="sl-btn sl-btn-danger" style="font-size:11px;padding:2px 8px"
            data-ol-type="${this._esc(r.type)}" data-ol-id="${this._esc(r.id)}"
            onclick="(function(el){document.querySelector('[data-sl-settings]').__ctrl._removeOrgLabel(el.dataset.olType,el.dataset.olId)})(this)">Remove</button></td>
        </tr>`).join('') : '<tr><td colspan="4" style="padding:12px;text-align:center;color:var(--sl-text-muted)">No labels configured</td></tr>';
      return `
        <div class="sl-table-wrap" style="margin-bottom:16px">
          <table class="sl-table">
            <thead><tr><th>Type</th><th>ID</th><th>Display Name</th><th></th></tr></thead>
            <tbody id="sl-orglabel-body">${rowsHtml}</tbody>
          </table>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end">
          <div>
            <div class="sl-hint" style="margin-bottom:4px">Type</div>
            <select id="sl-ol-type" class="sl-input" style="height:36px">
              ${types.map(t => `<option value="${t}">${t}</option>`).join('')}
            </select>
          </div>
          <div>
            <div class="sl-hint" style="margin-bottom:4px">ID (e.g. 1000)</div>
            <input id="sl-ol-id" class="sl-input" type="text" placeholder="1000" style="max-width:120px"/>
          </div>
          <div>
            <div class="sl-hint" style="margin-bottom:4px">Display Name</div>
            <input id="sl-ol-name" class="sl-input" type="text" placeholder="IDES AG" style="max-width:200px"/>
          </div>
          <button class="sl-btn sl-btn-primary"
            onclick="document.querySelector('[data-sl-settings]').__ctrl._addOrgLabel()">Add</button>
        </div>`;
    },

    _getOrgLabelRows(json) {
      try {
        const map = json ? JSON.parse(json) : {};
        const rows = [];
        for (const [type, entries] of Object.entries(map)) {
          for (const [id, name] of Object.entries(entries || {})) {
            rows.push({ type, id, name });
          }
        }
        return rows;
      } catch { return []; }
    },

    async _addOrgLabel() {
      const type = document.getElementById('sl-ol-type')?.value;
      const id   = (document.getElementById('sl-ol-id')?.value || '').trim();
      const name = (document.getElementById('sl-ol-name')?.value || '').trim();
      if (!type || !id || !name) { sap.m.MessageToast.show('Type, ID, and Name are all required.'); return; }
      try {
        const cur = JSON.parse(this._model.getProperty('/orgUnitLabels') || '{}');
        if (!cur[type]) cur[type] = {};
        cur[type][id] = name;
        const json = JSON.stringify(cur);
        await Api.saveConfig({ orgUnitLabels: json });
        this._model.setProperty('/orgUnitLabels', json);
        Labels.init({ orgUnitLabels: json });
        this._refreshOrgLabelTable();
        sap.m.MessageToast.show('Label saved.');
      } catch (e) { sap.m.MessageToast.show('Save failed: ' + e.message); }
    },

    async _removeOrgLabel(type, id) {
      try {
        const cur = JSON.parse(this._model.getProperty('/orgUnitLabels') || '{}');
        if (cur[type]) delete cur[type][id];
        const json = JSON.stringify(cur);
        await Api.saveConfig({ orgUnitLabels: json });
        this._model.setProperty('/orgUnitLabels', json);
        Labels.init({ orgUnitLabels: json });
        this._refreshOrgLabelTable();
        sap.m.MessageToast.show('Label removed.');
      } catch (e) { sap.m.MessageToast.show('Remove failed: ' + e.message); }
    },

    _refreshOrgLabelTable() {
      const tbody = document.getElementById('sl-orglabel-body');
      if (!tbody) return;
      const rows = this._getOrgLabelRows(this._model.getProperty('/orgUnitLabels'));
      tbody.innerHTML = rows.length ? rows.map(r => `
        <tr>
          <td>${this._esc(r.type)}</td><td>${this._esc(r.id)}</td><td>${this._esc(r.name)}</td>
          <td><button class="sl-btn sl-btn-danger" style="font-size:11px;padding:2px 8px"
            data-ol-type="${this._esc(r.type)}" data-ol-id="${this._esc(r.id)}"
            onclick="(function(el){document.querySelector('[data-sl-settings]').__ctrl._removeOrgLabel(el.dataset.olType,el.dataset.olId)})(this)">Remove</button></td>
        </tr>`).join('') : '<tr><td colspan="4" style="padding:12px;text-align:center;color:var(--sl-text-muted)">No labels configured</td></tr>';
    },

    _statusFields() {
      return `
        <div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--sl-border)">
          <div style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.04em;color:var(--sl-text-muted);margin-bottom:10px">Connection Test</div>
          <div id="sl-test-result" class="sl-test-result">
            <div class="sl-test-icon">🔌</div>
            <div>
              <div class="sl-test-title">Not yet tested</div>
              <div class="sl-test-msg">Use the <strong>Test Connection</strong> button below to verify S/4HANA access.</div>
            </div>
          </div>
          <div style="margin-top:12px;display:grid;grid-template-columns:140px 1fr;gap:6px 12px;font-size:12px">
            <span style="color:var(--sl-text-muted)">Last Tested</span><span id="sl-info-tested">Never</span>
            <span style="color:var(--sl-text-muted)">Response Time</span><span id="sl-info-ms">—</span>
            <span style="color:var(--sl-text-muted)">System Info</span><span id="sl-info-sys" style="font-size:0.75rem">—</span>
          </div>
        </div>`;
    },

    // ── Bindings ───────────────────────────────────────────────────────────────

    _bindInputs() {
      const bind = (id, prop) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('input', () => this._model.setProperty(prop, el.value));
        const v = this._model.getProperty(prop);
        if (v) el.value = v;
      };
      const destEl = document.getElementById('sl-destinationName');
      if (destEl) {
        const onDestChange = () => {
          const val = destEl.value.trim();
          this._model.setProperty('/destinationName', val);
          const dests = this._model.getProperty('/destinations') || [];
          const dest  = dests.find(d => d.name === val);
          if (dest?.url) {
            const deepLinkEl = document.getElementById('sl-deepLinkBaseUrl');
            if (deepLinkEl) deepLinkEl.value = dest.url;
            this._model.setProperty('/deepLinkBaseUrl', dest.url);
          }
          this._refreshCredentialsBlock(val);
          // Auto-save destination selection immediately
          if (val) Api.saveConfig({ destinationName: val }).catch(() => {});
        };
        destEl.addEventListener('input',  onDestChange);
        destEl.addEventListener('change', onDestChange);
      }
      bind('sl-odataPath',       '/odataPath');
      bind('sl-deepLinkBaseUrl', '/deepLinkBaseUrl');
      bind('sl-sapClient',       '/sapClient');
    },

    _bindDeepLinks() {
      const toggle = document.getElementById('sl-enableDeepLinks');
      const config = document.getElementById('sl-deeplink-config');
      if (!toggle || !config) return;
      const update = () => {
        const on = toggle.checked;
        this._model.setProperty('/enableDeepLinks', on);
        config.style.display = on ? 'block' : 'none';
      };
      toggle.addEventListener('change', update);
      toggle.checked = !!this._model.getProperty('/enableDeepLinks');
      update();
      document.querySelectorAll('input[name=deepLinkType]').forEach(radio => {
        radio.addEventListener('change', () => this._model.setProperty('/deepLinkType', radio.value));
      });
    },

    // ── Config load ────────────────────────────────────────────────────────────

    async _loadConfig() {
      try {
        const data = await Api.getConfig();
        if (!data) return;
        this._model.setProperty('/destinationName',  data.destinationName  || '');
        this._model.setProperty('/destinationMode',  data.destinationMode  || 'auto');
        this._model.setProperty('/odataPath',        data.odataPath        || '');
        this._model.setProperty('/enableDeepLinks',  !!data.enableDeepLinks);
        this._model.setProperty('/deepLinkType',     data.deepLinkType     || 'sapgui');
        this._model.setProperty('/deepLinkBaseUrl',  data.deepLinkBaseUrl  || '');
        this._model.setProperty('/sapClient',        data.sapClient        || '');
        this._model.setProperty('/capexCategories',  data.capexCategories  || 'A,P,Q');
        this._model.setProperty('/orgUnitLabels',    data.orgUnitLabels    || '{}');
        Labels.init(data);
        this._syncDomFromModel();
        if (data.lastTestStatus && data.lastTestStatus !== 'untested') {
          this._renderTestResult(data.lastTestStatus, data.lastTestMessage, data.lastTestDurationMs, '', data.lastTestedAt);
        }
      } catch (e) { console.warn('Config load failed', e); }
    },

    _syncDomFromModel() {
      const set = (id, prop) => { const el = document.getElementById(id); const v = this._model.getProperty(prop); if (el && v != null) el.value = v; };
      set('sl-destinationName',  '/destinationName');
      set('sl-odataPath',        '/odataPath');
      const dmMode = this._model.getProperty('/destinationMode') || 'auto';
      const dmRadio = document.getElementById(`sl-dm-${dmMode}`);
      if (dmRadio) dmRadio.checked = true;
      this._refreshCredentialsBlock(this._model.getProperty('/destinationName'));
      set('sl-deepLinkBaseUrl',  '/deepLinkBaseUrl');
      set('sl-sapClient',        '/sapClient');
      const toggle = document.getElementById('sl-enableDeepLinks');
      if (toggle) {
        toggle.checked = !!this._model.getProperty('/enableDeepLinks');
        const config = document.getElementById('sl-deeplink-config');
        if (config) config.style.display = toggle.checked ? 'block' : 'none';
      }
      const dlType = this._model.getProperty('/deepLinkType') || 'sapgui';
      const radio = document.getElementById(`sl-dlType-${dlType}`);
      if (radio) radio.checked = true;
    },

    // ── Save & Test ────────────────────────────────────────────────────────────

    onSave: async function () {
      const strip = this.byId('msgStrip');
      const body = {
        destinationName: document.getElementById('sl-destinationName')?.value || '',
        destinationMode: this._model.getProperty('/destinationMode') || 'auto',
        odataPath:       document.getElementById('sl-odataPath')?.value || '',
        enableDeepLinks: !!document.getElementById('sl-enableDeepLinks')?.checked,
        deepLinkType:    this._model.getProperty('/deepLinkType') || 'sapgui',
        deepLinkBaseUrl: document.getElementById('sl-deepLinkBaseUrl')?.value || '',
        sapClient:       document.getElementById('sl-sapClient')?.value || ''
      };
      if (!body.destinationName) { this._showMsg(strip, 'error', 'Destination Name is required.'); return; }
      try {
        this.byId('btnSave').setBusy(true);
        await Api.saveConfig(body);
        DeepLinks.invalidate();
        this._showMsg(strip, 'success', 'Configuration saved.');
        this.byId('lastSavedText').setText(`Saved ${new Date().toLocaleTimeString()}`);
      } catch (e) { this._showMsg(strip, 'error', `Save failed: ${e.message}`); }
      finally { this.byId('btnSave').setBusy(false); }
    },

    onTest: async function () {
      const btnTest = this.byId('btnTest');
      btnTest.setBusy(true);
      this._renderTestResult('testing', 'Connecting to S/4HANA…', 0, '');
      const body = {
        destinationName: document.getElementById('sl-destinationName')?.value,
        odataPath:       document.getElementById('sl-odataPath')?.value,
      };
      try {
        const data   = await Api.testConnection(body);
        const result = data?.value ?? data;
        this._renderTestResult(result.status, result.message, result.durationMs, result.systemInfo, new Date().toISOString());
      } catch (e) { this._renderTestResult('error', e.message, 0, ''); }
      finally { btnTest.setBusy(false); }
    },

    _renderTestResult(status, message, durationMs, systemInfo, testedAt) {
      const el = document.getElementById('sl-test-result');
      if (!el) return;
      const icons  = { untested:'🔌', testing:'⏳', ok:'✅', error:'❌' };
      const titles = { untested:'Not tested', testing:'Testing…', ok:'Connection successful', error:'Connection failed' };
      el.className = `sl-test-result ${status}`;
      el.innerHTML = `
        <div class="sl-test-icon">${icons[status] || '❓'}</div>
        <div>
          <div class="sl-test-title">${this._esc(titles[status] || status)}</div>
          <div class="sl-test-msg">${this._esc(message || '')}</div>
          ${systemInfo ? `<div class="sl-test-meta">${this._esc(systemInfo)}</div>` : ''}
          ${durationMs ? `<div class="sl-test-meta">Response time: ${Number(durationMs)} ms</div>` : ''}
        </div>`;
      const s = id => document.getElementById(id);
      if (s('sl-info-tested')) s('sl-info-tested').textContent = testedAt ? new Date(testedAt).toLocaleString() : 'Never';
      if (s('sl-info-ms'))     s('sl-info-ms').textContent     = durationMs ? `${durationMs} ms` : '—';
      if (s('sl-info-sys'))    s('sl-info-sys').textContent    = systemInfo || '—';
      const badge = document.getElementById('sl-conn-status-badge');
      if (badge) {
        const cls  = { ok:'sl-badge-success', error:'sl-badge-error', testing:'sl-badge-info', untested:'sl-badge-neutral' };
        const text = { ok:'✓ Connected', error:'✗ Error', testing:'⏳ Testing…', untested:'Not tested' };
        badge.className   = `sl-badge ${cls[status] || 'sl-badge-neutral'}`;
        badge.textContent = text[status] || status;
      }
    },

    async _loadAlertPollingStatus() {
      const el = document.getElementById('sl-alert-polling-body');
      if (!el) return;
      try {
        const alerts = await Api.getAlerts();
        const active = (Array.isArray(alerts?.value) ? alerts.value : (Array.isArray(alerts) ? alerts : []))
          .filter(a => a.isActive && a.refreshIntervalMinutes > 0);
        if (!active.length) {
          el.innerHTML = '<div style="color:var(--sl-text-muted);font-size:13px">No limits with auto-refresh configured. Set a refresh interval on any active limit in the <a onclick="window.sl_navTo(\'alerts\')" style="cursor:pointer;color:var(--sl-brand)">Limits</a> view.</div>';
          return;
        }
        const minInterval = Math.min(...active.map(a => a.refreshIntervalMinutes));
        const rows = active.map(a => `
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;font-size:13px">
            <span class="sl-badge sl-badge-info" style="min-width:48px;text-align:center">↻ ${Number(a.refreshIntervalMinutes)}m</span>
            <span>${this._esc(a.label || a.metric || '—')}</span>
          </div>`).join('');
        el.innerHTML = `
          <div style="margin-bottom:12px;padding:8px 12px;background:var(--sl-success-bg);border-radius:6px;font-size:13px;color:var(--sl-text)">
            Polling active — fastest interval: every <strong>${Number(minInterval)} min</strong>
          </div>
          ${rows}`;
      } catch (e) {
        el.innerHTML = `<div style="color:var(--sl-text-muted);font-size:13px">Could not load limits: ${this._esc(e.message)}</div>`;
      }
    },

    async _loadDevCreds() {
      try {
        const res = await Api.readLocalDestinations();
        const content = res?.value?.content ?? res?.content ?? '[]';
        this._devCreds = JSON.parse(content);
      } catch { this._devCreds = []; }
    },

    _refreshCredentialsBlock(destName) {
      const block = document.getElementById('sl-dest-creds');
      if (!block) return;
      const dests = this._model.getProperty('/destinations') || [];
      const dest  = dests.find(d => d.name === destName);
      const isBasic = dest && (dest.authentication || '').toLowerCase().includes('basic');
      if (!isBasic) { block.style.display = 'none'; return; }
      block.style.display = 'block';
      const existing = (Array.isArray(this._devCreds) ? this._devCreds : []).find(c => c.name === destName) || {};
      const userEl = document.getElementById('sl-cred-username');
      const passEl = document.getElementById('sl-cred-password');
      const resEl  = document.getElementById('sl-cred-result');
      if (userEl) userEl.value = existing.username || '';
      if (passEl) passEl.value = existing.password || '';
      if (resEl)  resEl.textContent = '';
    },

    onSaveCredentials: async function () {
      const destName = this._model.getProperty('/destinationName');
      const username = document.getElementById('sl-cred-username')?.value || '';
      const password = document.getElementById('sl-cred-password')?.value || '';
      const resEl    = document.getElementById('sl-cred-result');
      if (!destName) { if (resEl) { resEl.style.color = 'var(--sl-error)'; resEl.textContent = 'No destination selected.'; } return; }

      const base    = Array.isArray(this._devCreds) ? this._devCreds : [];
      const existing = base.find(d => d.name === destName) || { name: destName };
      const others   = base.filter(d => d.name !== destName);
      const updated  = [...others, { ...existing, username, password }];
      const content  = JSON.stringify(updated, null, 2);
      try {
        const res = await Api.writeLocalDestinations(content);
        const r   = res?.value ?? res;
        if (r?.success) {
          this._devCreds = updated;
          if (resEl) { resEl.style.color = 'var(--sl-success)'; resEl.textContent = 'Saved.'; }
        } else {
          if (resEl) { resEl.style.color = 'var(--sl-error)'; resEl.textContent = r?.message || 'Save failed.'; }
        }
      } catch (e) {
        if (resEl) { resEl.style.color = 'var(--sl-error)'; resEl.textContent = e.message; }
      }
    },

    _jsonEditorHtml(editorId, content, hint, resultId, saveFn) {
      return `
        <textarea id="${editorId}" class="sl-input" rows="12"
          style="font-family:monospace;font-size:0.78rem;resize:vertical;white-space:pre;width:100%"
          spellcheck="false">${this._esc(content)}</textarea>
        <div class="sl-hint" style="margin-top:6px">${hint}</div>
        <div id="${resultId}" style="margin-top:8px"></div>
        <button class="sl-btn sl-btn-primary" style="margin-top:10px"
          onclick="document.getElementById('sl-card-grid').__ctrl.${saveFn}()">Save</button>`;
    },

    async _saveJsonEditor(editorId, resultId, saveFn) {
      const textarea = document.getElementById(editorId);
      const resultEl = document.getElementById(resultId);
      if (!textarea || !resultEl) return;
      try { JSON.parse(textarea.value); }
      catch (e) { resultEl.innerHTML = `<div style="color:var(--sl-error)">Invalid JSON: ${this._esc(e.message)}</div>`; return; }
      try {
        const res = await saveFn(textarea.value);
        const r   = res?.value ?? res;
        resultEl.innerHTML = r?.success
          ? `<div style="color:var(--sl-success)">${this._esc(r.message || 'Saved')}</div>`
          : `<div style="color:var(--sl-error)">${this._esc(r?.message || 'Save failed')}</div>`;
      } catch (e) {
        resultEl.innerHTML = `<div style="color:var(--sl-error)">Error: ${this._esc(e.message)}</div>`;
      }
    },

    _showMsg(strip, type, text) {
      if (!strip) return;
      strip.setType(type === 'success' ? 'Success' : type === 'error' ? 'Error' : 'Information');
      strip.setText(text);
      strip.setVisible(true);
    },

    _esc(s) {
      return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
  });
});
