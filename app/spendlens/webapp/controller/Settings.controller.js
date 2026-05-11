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
        authMode: 'basic', destinationName: 'S4D',
        directUrl: '', odataPath: '/sap/opu/odata4/sap/api_purchaseorder_2/srvd_a2x/sap/purchaseorder/0001',
        serviceUsername: '', servicePassword: '',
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

          <section class="sl-settings-section">
            <div class="sl-settings-section-header">
              <div class="sl-settings-section-title">Authentication</div>
              <div class="sl-settings-section-desc">How users authenticate against S/4HANA</div>
            </div>
            <div class="sl-settings-section-body">
              ${this._authFields()}
            </div>
          </section>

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
              <div class="sl-settings-section-desc">Configure display names for Company Codes, Plants, Purchasing Orgs, and Purchasing Groups. ID is shown as secondary text.</div>
            </div>
            <div class="sl-settings-section-body">
              ${this._orgUnitFields()}
            </div>
          </section>

          <section class="sl-settings-section" id="sl-alert-polling-section">
            <div class="sl-settings-section-header">
              <div class="sl-settings-section-title">Spend Limit Auto-Refresh</div>
              <div class="sl-settings-section-desc">Shows the current auto-refresh schedule derived from active limits. Configure per-limit refresh intervals in the Limits view.</div>
            </div>
            <div class="sl-settings-section-body" id="sl-alert-polling-body">
              <div style="color:var(--sl-text-muted);font-size:13px">Loading…</div>
            </div>
          </section>

        </div>`;

      this._bindAuthTiles();
      this._bindInputs();
      this._bindDeepLinks();
      this._updatePasswordToggle(this._model.getProperty('/authMode'));
    },

    // ── Section bodies ─────────────────────────────────────────────────────────

    _connectionFields() {
      const dests    = this._model.getProperty('/destinations') || [];
      const selected = this._model.getProperty('/destinationName') || '';
      const options  = dests.length
        ? dests.map(d => `<option value="${this._esc(d.name)}"${d.name === selected ? ' selected' : ''}>${this._esc(d.name)}${d.url ? ` (${this._esc(d.url)})` : ''}</option>`).join('')
        : `<option value="${this._esc(selected)}">${this._esc(selected) || 'No destinations found'}</option>`;
      return `
        <div class="sl-form-row">
          <div class="sl-form-label">Destination Name <span class="sl-required">*</span></div>
          <div class="sl-form-control">
            <select id="sl-destinationName" class="sl-input" aria-label="Destination Name" style="height:36px">${options}</select>
            <div class="sl-hint">BTP Destination name configured in BTP Cockpit or default-env.json</div>
          </div>
        </div>
        <div class="sl-form-row">
          <div class="sl-form-label">Direct URL <span style="font-weight:400;font-size:0.85em">(optional)</span></div>
          <div class="sl-form-control">
            <input id="sl-directUrl" class="sl-input" type="text" aria-label="Direct URL"
              placeholder="http://s4hana01.example.local:50000"/>
            <div class="sl-hint">Bypasses BTP connectivity. For local testing against on-premise systems.</div>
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

    _authFields() {
      return `
        <div class="sl-form-row">
          <div class="sl-form-label">Auth Method</div>
          <div class="sl-form-control">
            <div class="sl-auth-tiles" role="radiogroup" aria-label="Authentication method">
              <div class="sl-auth-tile selected" data-authclass="credential"
                tabindex="0" role="radio" aria-checked="true" aria-label="Basic / Service User">
                <div class="sl-auth-tile-name">Basic / Service User</div>
                <div class="sl-auth-tile-desc">Authenticate with SAP username and password.</div>
              </div>
              <div class="sl-auth-tile" data-authclass="principal"
                tabindex="0" role="radio" aria-checked="false" aria-label="Principal Propagation">
                <div class="sl-auth-tile-name">Principal Propagation</div>
                <div class="sl-auth-tile-desc">Single sign-on via SAP BTP. No credentials required.</div>
              </div>
            </div>

            <div id="sl-cred-subtype" style="margin-top:12px;padding:12px;background:var(--sl-bg);border-radius:6px;border:1px solid var(--sl-border)">
              <div style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.04em;color:var(--sl-text-muted);margin-bottom:10px">User type</div>
              <label style="display:flex;align-items:flex-start;gap:10px;cursor:pointer;margin-bottom:10px">
                <input type="radio" name="credType" value="basic" checked
                  style="margin-top:3px;accent-color:var(--sl-brand)"/>
                <div>
                  <div style="font-size:13px;font-weight:500;color:var(--sl-text)">Per-user credentials (Basic Auth)</div>
                  <div style="font-size:11px;color:var(--sl-text-muted)">Each user logs in with their own SAP account. No passwords stored in SpendLens.</div>
                </div>
              </label>
              <label style="display:flex;align-items:flex-start;gap:10px;cursor:pointer">
                <input type="radio" name="credType" value="service"
                  style="margin-top:3px;accent-color:var(--sl-brand)"/>
                <div>
                  <div style="font-size:13px;font-weight:500;color:var(--sl-text)">Shared service account</div>
                  <div style="font-size:11px;color:var(--sl-text-muted)">A fixed technical SAP user connects on behalf of all SpendLens users.</div>
                </div>
              </label>
            </div>

            <div id="sl-cred-panel" class="sl-cred-panel hidden" style="margin-top:12px">
              <div class="sl-form-row" style="margin-bottom:12px">
                <div class="sl-form-label" style="padding-top:8px">SAP Username <span class="sl-required">*</span></div>
                <input id="sl-svcUser" class="sl-input" type="text" aria-label="SAP Username" aria-required="true" placeholder="SRV_SPENDLENS"/>
              </div>
              <div class="sl-form-row" style="margin-bottom:0">
                <div class="sl-form-label" style="padding-top:8px">SAP Password <span class="sl-required">*</span></div>
                <div style="position:relative">
                  <input id="sl-svcPass" class="sl-input" type="password" aria-label="SAP Password" aria-required="true" placeholder="••••••••"/>
                  <button type="button" aria-label="Toggle password visibility"
                    onclick="(function(b){var i=document.getElementById('sl-svcPass');i.type=i.type==='password'?'text':'password';b.textContent=i.type==='password'?'👁':'🙈'})(this)"
                    style="position:absolute;right:8px;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;font-size:1rem;padding:0">👁</button>
                </div>
              </div>
            </div>

            <div id="sl-auth-principal-hint" class="sl-hint"
              style="margin-top:10px;padding:8px 12px;background:var(--sl-info-bg);border-radius:6px;border-left:3px solid var(--sl-info);display:none">
              The BTP Destination handles SSO. No credentials need to be stored in SpendLens.
            </div>
          </div>
        </div>`;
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

    _bindAuthTiles() {
      document.querySelectorAll('.sl-auth-tile').forEach(tile => {
        const activate = () => {
          document.querySelectorAll('.sl-auth-tile').forEach(t => {
            t.classList.remove('selected');
            t.setAttribute('aria-checked', 'false');
          });
          tile.classList.add('selected');
          tile.setAttribute('aria-checked', 'true');
          const authClass = tile.dataset.authclass;
          const subtypePanel = document.getElementById('sl-cred-subtype');
          const principalHint = document.getElementById('sl-auth-principal-hint');
          if (authClass === 'principal') {
            if (subtypePanel)    subtypePanel.style.display = 'none';
            if (principalHint)   principalHint.style.display = 'block';
            this._model.setProperty('/authMode', 'principal');
          } else {
            if (subtypePanel)    subtypePanel.style.display = 'block';
            if (principalHint)   principalHint.style.display = 'none';
            const credType = document.querySelector('input[name=credType]:checked')?.value || 'basic';
            this._model.setProperty('/authMode', credType);
          }
          this._updatePasswordToggle(this._model.getProperty('/authMode'));
        };
        tile.addEventListener('click', activate);
        tile.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); activate(); } });
      });

      document.querySelectorAll('input[name=credType]').forEach(radio => {
        radio.addEventListener('change', () => {
          this._model.setProperty('/authMode', radio.value);
          this._updatePasswordToggle(radio.value);
        });
      });
    },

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
        destEl.addEventListener('change', () => {
          const val = destEl.value;
          this._model.setProperty('/destinationName', val);
          // Auto-fill deep link base URL from destination URL
          const dests = this._model.getProperty('/destinations') || [];
          const dest  = dests.find(d => d.name === val);
          if (dest?.url) {
            const deepLinkEl = document.getElementById('sl-deepLinkBaseUrl');
            if (deepLinkEl) deepLinkEl.value = dest.url;
            this._model.setProperty('/deepLinkBaseUrl', dest.url);
          }
        });
        const v = this._model.getProperty('/destinationName');
        if (v) destEl.value = v;
      }
      bind('sl-directUrl',       '/directUrl');
      bind('sl-odataPath',       '/odataPath');
      bind('sl-svcUser',         '/serviceUsername');
      bind('sl-svcPass',         '/servicePassword');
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

    _updatePasswordToggle(mode) {
      const cred = document.getElementById('sl-cred-panel');
      if (cred) {
        cred.classList.toggle('hidden', mode !== 'service');
      }
    },

    _selectAuthTile(mode) {
      const authClass = mode === 'principal' ? 'principal' : 'credential';
      document.querySelectorAll('.sl-auth-tile').forEach(t => {
        const isMe = t.dataset.authclass === authClass;
        t.classList.toggle('selected', isMe);
        t.setAttribute('aria-checked', String(isMe));
      });
      const subtypePanel  = document.getElementById('sl-cred-subtype');
      const principalHint = document.getElementById('sl-auth-principal-hint');
      if (authClass === 'credential') {
        if (subtypePanel)  subtypePanel.style.display  = 'block';
        if (principalHint) principalHint.style.display = 'none';
        const radio = document.querySelector(`input[name=credType][value="${mode}"]`);
        if (radio) radio.checked = true;
      } else {
        if (subtypePanel)  subtypePanel.style.display  = 'none';
        if (principalHint) principalHint.style.display = 'block';
      }
    },

    // ── Config load ────────────────────────────────────────────────────────────

    async _loadConfig() {
      try {
        const data = await Api.getConfig();
        if (!data || !data.destinationName) return;
        this._model.setProperty('/destinationName',  data.destinationName  || 'S4D');
        this._model.setProperty('/directUrl',        data.directUrl        || '');
        this._model.setProperty('/odataPath',        data.odataPath        || '');
        this._model.setProperty('/authMode',         data.authMode         || 'basic');
        this._model.setProperty('/enableDeepLinks',  !!data.enableDeepLinks);
        this._model.setProperty('/deepLinkType',     data.deepLinkType     || 'sapgui');
        this._model.setProperty('/deepLinkBaseUrl',  data.deepLinkBaseUrl  || '');
        this._model.setProperty('/sapClient',        data.sapClient        || '');
        this._model.setProperty('/capexCategories',  data.capexCategories  || 'A,P,Q');
        this._model.setProperty('/orgUnitLabels',    data.orgUnitLabels    || '{}');
        Labels.init(data);
        this._syncDomFromModel();
        this._selectAuthTile(data.authMode || 'basic');
        this._updatePasswordToggle(data.authMode || 'basic');
        if (data.lastTestStatus && data.lastTestStatus !== 'untested') {
          this._renderTestResult(data.lastTestStatus, data.lastTestMessage, data.lastTestDurationMs, '', data.lastTestedAt);
        }
      } catch (e) { console.warn('Config load failed', e); }
    },

    _syncDomFromModel() {
      const set = (id, prop) => { const el = document.getElementById(id); const v = this._model.getProperty(prop); if (el && v != null) el.value = v; };
      set('sl-destinationName',  '/destinationName');
      set('sl-directUrl',        '/directUrl');
      set('sl-odataPath',        '/odataPath');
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
        destinationName: document.getElementById('sl-destinationName')?.value || 'S4D',
        directUrl:       document.getElementById('sl-directUrl')?.value || '',
        odataPath:       document.getElementById('sl-odataPath')?.value || '',
        authMode:        this._model.getProperty('/authMode'),
        serviceUsername: document.getElementById('sl-svcUser')?.value || '',
        servicePassword: document.getElementById('sl-svcPass')?.value || '',
        enableDeepLinks: !!document.getElementById('sl-enableDeepLinks')?.checked,
        deepLinkType:    this._model.getProperty('/deepLinkType') || 'sapgui',
        deepLinkBaseUrl: document.getElementById('sl-deepLinkBaseUrl')?.value || '',
        sapClient:       document.getElementById('sl-sapClient')?.value || ''
      };
      if (!body.destinationName) { this._showMsg(strip, 'error', 'Destination Name is required.'); return; }
      if (body.authMode === 'service' && !body.serviceUsername) { this._showMsg(strip, 'error', 'Service Username is required for Service Account mode.'); return; }
      try {
        this.byId('btnSave').setBusy(true);
        const res = await fetch("/config/Config('main')", {
          method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
        });
        if (!res.ok) { const err = await res.json().catch(() => ({})); throw new Error(err?.error?.message || `HTTP ${res.status}`); }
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
        directUrl:       document.getElementById('sl-directUrl')?.value,
        authMode:        this._model.getProperty('/authMode'),
        serviceUsername: document.getElementById('sl-svcUser')?.value || '',
        servicePassword: document.getElementById('sl-svcPass')?.value || ''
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
