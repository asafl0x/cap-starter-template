sap.ui.define([
  'sap/ui/core/mvc/Controller',
  'sap/ui/model/json/JSONModel',
  'spendlens/app/lib/ApiClient',
  'spendlens/app/lib/DeepLinks'
], function (Controller, JSONModel, Api, DeepLinks) {
  'use strict';

  const AUTH_MODES = [
    { key: 'basic',     name: 'Basic Authentication',   desc: 'Each user logs in with their own SAP credentials. No credentials stored.',                icon: '👤', cls: 'basic',     hasCreds: false },
    { key: 'principal', name: 'Principal Propagation',  desc: 'Single sign-on via SAP BTP. Destination must be configured for principal propagation.', icon: '🔑', cls: 'principal', hasCreds: false },
    { key: 'service',   name: 'Service / Technical User', desc: 'A shared SAP technical user connects on behalf of all users. Credentials stored in config.', icon: '⚙️', cls: 'service', hasCreds: true }
  ];

  return Controller.extend('spendlens.app.controller.Settings', {

    onInit() {
      this._model = new JSONModel({
        authMode: 'basic', destinationName: 'S4D',
        directUrl: '', odataPath: '/sap/opu/odata4/sap/api_purchaseorder_2/srvd_a2x/sap/purchaseorder/0001',
        serviceUsername: '', servicePassword: '',
        testStatus: 'untested', testMessage: '', testDuration: 0, destinations: [],
        enableDeepLinks: false, deepLinkType: 'sapgui', deepLinkBaseUrl: '', sapClient: ''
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
      this._renderCards();
      this._loadConfig();
    },

    _renderCards() {
      const grid = document.getElementById('sl-card-grid');
      if (!grid) { setTimeout(() => this._renderCards(), 80); return; }
      grid.innerHTML = `
        <div class="sl-settings-grid">
          ${this._cardHtml('connection', '🔌', 'System Connection',  'S/4HANA destination & endpoint',  this._connectionBody())}
          ${this._cardHtml('auth',       '🔒', 'Authentication',     'How users connect to S/4HANA',    this._authBody())}
          ${this._cardHtml('deeplinks',  '🔗', 'Navigation & Deep Links', 'Direct links to S/4HANA documents', this._deepLinksBody())}
          ${this._cardHtml('status',     '✅', 'Connection Status',  'Live system health & test result', this._statusBody())}
        </div>`;
      this._bindAuthTiles();
      this._bindInputs();
      this._bindDeepLinks();
      this._updatePasswordToggle(this._model.getProperty('/authMode'));
    },

    _cardHtml(id, icon, title, subtitle, body) {
      return `
        <div class="sl-card" id="sl-card-${id}">
          <div class="sl-card-header">
            <div><span class="sl-card-icon" aria-hidden="true">${icon}</span></div>
            <div><div class="sl-card-title">${title}</div><div class="sl-card-subtitle">${subtitle}</div></div>
          </div>
          <div class="sl-card-body">${body}</div>
        </div>`;
    },

    _connectionBody() {
      const dests    = this._model.getProperty('/destinations') || [];
      const selected = this._model.getProperty('/destinationName') || '';
      const options  = dests.length
        ? dests.map(d => `<option value="${d.name}"${d.name === selected ? ' selected' : ''}>${d.name}${d.url ? ` (${d.url})` : ''}</option>`).join('')
        : `<option value="${selected}">${selected || 'No destinations found'}</option>`;
      return `
        <div class="sl-field">
          <label class="sl-label" for="sl-destinationName">Destination Name <span class="sl-required" aria-hidden="true">*</span></label>
          <select id="sl-destinationName" class="sl-input" aria-label="Destination Name" aria-required="true">${options}</select>
          <div class="sl-hint">BTP Destination name from BTP Cockpit or default-env.json</div>
        </div>
        <div class="sl-field">
          <label class="sl-label" for="sl-directUrl">Direct URL <span style="font-weight:400;font-size:0.85em" aria-hidden="true">(optional — local dev)</span></label>
          <input id="sl-directUrl" class="sl-input" type="text" aria-label="Direct URL"
            placeholder="http://s4hana01.example.local:50000"/>
          <div class="sl-hint">Bypasses BTP connectivity. Use for local testing against on-premise systems.</div>
        </div>
        <div class="sl-field">
          <label class="sl-label" for="sl-odataPath">OData Service Path</label>
          <input id="sl-odataPath" class="sl-input" type="text" aria-label="OData Service Path"
            style="font-family:monospace;font-size:0.82rem"
            value="/sap/opu/odata4/sap/api_purchaseorder_2/srvd_a2x/sap/purchaseorder/0001"/>
          <div class="sl-hint">Default path for API_PURCHASEORDER_2 (OData v4).</div>
        </div>`;
    },

    _authBody() {
      const tiles = AUTH_MODES.map(m => `
        <div class="sl-auth-tile${m.key === 'basic' ? ' selected' : ''}" data-key="${m.key}"
          tabindex="0" role="radio" aria-checked="${m.key === 'basic'}" aria-label="${m.name}">
          <input type="radio" name="authMode" value="${m.key}" ${m.key === 'basic' ? 'checked' : ''} aria-label="${m.name}"/>
          <div>
            <div class="sl-auth-tile-name">${m.name}</div>
            <div class="sl-auth-tile-desc">${m.desc}</div>
          </div>
        </div>`).join('');
      return `
        <div class="sl-auth-tiles" role="radiogroup" aria-label="Authentication mode">${tiles}</div>
        <div id="sl-cred-panel" class="sl-cred-panel hidden">
          <div class="sl-field">
            <label class="sl-label" for="sl-svcUser">SAP Username <span class="sl-required" aria-hidden="true">*</span></label>
            <input id="sl-svcUser" class="sl-input" type="text" aria-label="SAP Username" aria-required="true" placeholder="SRV_SPENDLENS"/>
          </div>
          <div class="sl-field" style="margin-bottom:0">
            <label class="sl-label" for="sl-svcPass">SAP Password <span class="sl-required" aria-hidden="true">*</span></label>
            <div style="position:relative">
              <input id="sl-svcPass" class="sl-input" type="password" aria-label="SAP Password" aria-required="true" placeholder="••••••••"/>
              <button type="button" aria-label="Toggle password visibility"
                onclick="(function(b){var i=document.getElementById('sl-svcPass');i.type=i.type==='password'?'text':'password';b.textContent=i.type==='password'?'👁':'🙈'})(this)"
                style="position:absolute;right:8px;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;font-size:1rem;padding:0">👁</button>
            </div>
          </div>
        </div>
        <div id="sl-auth-info" class="sl-hint" style="margin-top:10px;padding:8px 12px;background:var(--sl-info-bg);border-radius:6px;border-left:3px solid var(--sl-info)">
          Users authenticate with their own SAP credentials at login. No passwords stored.
        </div>`;
    },

    _deepLinksBody() {
      return `
        <div class="sl-field">
          <label class="sl-label" style="display:flex;align-items:center;gap:8px;cursor:pointer">
            <input type="checkbox" id="sl-enableDeepLinks" aria-label="Enable deep links"
              style="width:16px;height:16px;accent-color:var(--sl-brand);cursor:pointer"/>
            Enable deep links to S/4HANA documents
          </label>
          <div class="sl-hint">When enabled, PO numbers in tables become clickable links that open the document directly in S/4HANA.</div>
        </div>
        <div id="sl-deeplink-config" style="display:none">
          <div class="sl-field">
            <label class="sl-label">Link Type</label>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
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
          <div class="sl-field">
            <label class="sl-label" for="sl-deepLinkBaseUrl">Base URL <span class="sl-required" aria-hidden="true">*</span></label>
            <input id="sl-deepLinkBaseUrl" class="sl-input" type="text" aria-label="Base URL"
              style="font-family:monospace;font-size:0.82rem"
              placeholder="https://s4hana.example.com:8443/sap/bc/gui/sap/its/webgui"/>
            <div class="sl-hint">
              SAP GUI for HTML example: <code>https://host:port/sap/bc/gui/sap/its/webgui</code><br>
              Fiori Launchpad example: <code>https://host:port/sap/bc/ui5_ui5/ui2/ushell/shells/abap/FioriLaunchpad.html</code>
            </div>
          </div>
          <div class="sl-field" style="margin-bottom:0">
            <label class="sl-label" for="sl-sapClient">SAP Client</label>
            <input id="sl-sapClient" class="sl-input" type="text" aria-label="SAP Client"
              style="max-width:120px" placeholder="100" maxlength="5"/>
            <div class="sl-hint">Added as <code>sap-client</code> URL parameter. Usually pre-configured in the BTP destination — only set if needed.</div>
          </div>
        </div>`;
    },

    _statusBody() {
      return `
        <div id="sl-test-result" class="sl-test-result">
          <div class="sl-test-icon">🔌</div>
          <div><div class="sl-test-title">Not yet tested</div>
               <div class="sl-test-msg">Click <strong>Test Connection</strong> to verify access to your S/4HANA system.</div></div>
        </div>
        <div style="margin-top:16px">
          <div class="sl-info-row"><span class="sl-info-key">Destination</span><span class="sl-info-value" id="sl-info-dest">—</span></div>
          <div class="sl-info-row"><span class="sl-info-key">Auth Mode</span><span class="sl-info-value" id="sl-info-auth">—</span></div>
          <div class="sl-info-row"><span class="sl-info-key">Last Tested</span><span class="sl-info-value" id="sl-info-tested">Never</span></div>
          <div class="sl-info-row"><span class="sl-info-key">Response Time</span><span class="sl-info-value" id="sl-info-ms">—</span></div>
          <div class="sl-info-row"><span class="sl-info-key">System Info</span><span class="sl-info-value" id="sl-info-sys" style="font-size:0.75rem">—</span></div>
        </div>`;
    },

    _bindAuthTiles() {
      document.querySelectorAll('.sl-auth-tile').forEach(tile => {
        const activate = () => {
          document.querySelectorAll('.sl-auth-tile').forEach(t => {
            t.classList.remove('selected');
            t.setAttribute('aria-checked', 'false');
            t.querySelector('input[type=radio]').checked = false;
          });
          tile.classList.add('selected');
          tile.setAttribute('aria-checked', 'true');
          tile.querySelector('input[type=radio]').checked = true;
          const key = tile.dataset.key;
          this._model.setProperty('/authMode', key);
          this._updatePasswordToggle(key);
        };
        tile.addEventListener('click', activate);
        tile.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); activate(); } });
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
        destEl.addEventListener('change', () => this._model.setProperty('/destinationName', destEl.value));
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
      const info = document.getElementById('sl-auth-info');
      if (!cred || !info) return;
      if (mode === 'service') {
        cred.classList.remove('hidden');
        info.style.display = 'none';
      } else {
        cred.classList.add('hidden');
        info.style.display = 'block';
        info.textContent = mode === 'basic'
          ? 'Users authenticate with their own SAP credentials. No passwords stored.'
          : 'No credentials required. The BTP destination handles authentication via SSO.';
      }
      const authEl = document.getElementById('sl-info-auth');
      if (authEl) authEl.textContent = { basic: 'Basic Auth', principal: 'Principal Propagation', service: 'Service User' }[mode] || mode;
    },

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
      const destEl = document.getElementById('sl-info-dest');
      if (destEl) destEl.textContent = this._model.getProperty('/destinationName') || '—';
      // Sync deep link fields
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

    _selectAuthTile(key) {
      document.querySelectorAll('.sl-auth-tile').forEach(t => {
        const isMe = t.dataset.key === key;
        t.classList.toggle('selected', isMe);
        t.setAttribute('aria-checked', String(isMe));
        t.querySelector('input[type=radio]').checked = isMe;
      });
    },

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
      if (body.authMode === 'service' && !body.serviceUsername) { this._showMsg(strip, 'error', 'Service Username is required for Service User mode.'); return; }
      try {
        this.byId('btnSave').setBusy(true);
        const res = await fetch("/config/Config('main')", {
          method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
        });
        if (!res.ok) { const err = await res.json().catch(() => ({})); throw new Error(err?.error?.message || `HTTP ${res.status}`); }
        DeepLinks.invalidate();
        this._showMsg(strip, 'success', 'Configuration saved successfully.');
        this.byId('lastSavedText').setText(`Saved ${new Date().toLocaleTimeString()}`);
        const destEl = document.getElementById('sl-info-dest');
        if (destEl) destEl.textContent = body.destinationName;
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
          <div class="sl-test-title">${titles[status] || status}</div>
          <div class="sl-test-msg">${message || ''}</div>
          ${systemInfo  ? `<div class="sl-test-meta">${systemInfo}</div>` : ''}
          ${durationMs  ? `<div class="sl-test-meta">Response time: ${durationMs} ms</div>` : ''}
        </div>`;
      const s = id => document.getElementById(id);
      if (s('sl-info-tested')) s('sl-info-tested').textContent = testedAt ? new Date(testedAt).toLocaleString() : 'Never';
      if (s('sl-info-ms'))     s('sl-info-ms').textContent     = durationMs ? `${durationMs} ms` : '—';
      if (s('sl-info-sys'))    s('sl-info-sys').textContent    = systemInfo || '—';
    },

    _showMsg(strip, type, text) {
      if (!strip) return;
      strip.setType(type === 'success' ? 'Success' : type === 'error' ? 'Error' : 'Information');
      strip.setText(text);
      strip.setVisible(true);
    }
  });
});
