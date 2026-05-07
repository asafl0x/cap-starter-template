sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/json/JSONModel"
], function (Controller, JSONModel) {
  "use strict";

  // ─── Auth mode definitions ──────────────────────────────────────────────────
  const AUTH_MODES = [
    {
      key:      "basic",
      name:     "Basic Authentication",
      desc:     "Each user logs in with their own SAP username & password. No credentials stored in the app.",
      icon:     "👤",
      cls:      "basic",
      hasCreds: false
    },
    {
      key:      "principal",
      name:     "Principal Propagation",
      desc:     "Single sign-on via SAP BTP. The BTP destination must be configured for principal propagation.",
      icon:     "🔑",
      cls:      "principal",
      hasCreds: false
    },
    {
      key:      "service",
      name:     "Service / Technical User",
      desc:     "A shared SAP technical user connects on behalf of all app users. Credentials stored in the app config.",
      icon:     "⚙️",
      cls:      "service",
      hasCreds: true
    }
  ];

  return Controller.extend("spendlens.cockpit.controller.Settings", {

    // ── Lifecycle ─────────────────────────────────────────────────────────────
    onInit: function () {
      this._model = new JSONModel({
        authMode:        "basic",
        destinationName: "S4D",
        directUrl:       "",
        odataPath:       "/sap/opu/odata4/sap/api_purchaseorder_2/srvd_a2x/sap/purchaseorder/0001",
        serviceUsername: "",
        servicePassword: "",
        testStatus:      "untested",
        testMessage:     "",
        testDuration:    0
      });
      this.getView().setModel(this._model, "cfg");

      // Delay DOM rendering until the view is fully visible
      const router = this.getOwnerComponent().getRouter();
      router.getRoute("settings").attachPatternMatched(this._onRouteMatched, this);
    },

    _onRouteMatched: async function () {
      // Load destinations first
      try {
        const ApiClient = await sap.ui.requireAsync("spendlens/cockpit/lib/ApiClient");
        const dests = await ApiClient.listDestinations();
        this._model.setProperty("/destinations", dests);
      } catch (e) {
        this._model.setProperty("/destinations", []);
      }
      this._renderCards();
      this._loadConfig();
    },

    // ── Card rendering (pure DOM — no Fiori Elements) ──────────────────────
    _renderCards: function () {
      const grid = document.getElementById("sl-card-grid");
      if (!grid) { setTimeout(() => this._renderCards(), 80); return; }

      grid.innerHTML = `
        ${this._cardHtml("connection", "blue",   this._iconPlug(),  "System Connection",  "S/4HANA destination & endpoint",   this._connectionBody())}
        ${this._cardHtml("auth",       "purple",  this._iconLock(),  "Authentication",     "How users connect to S/4HANA",     this._authBody())}
        ${this._cardHtml("status",     "green",   this._iconCheck(), "Connection Status",  "Live system health & test result",  this._statusBody())}
      `;

      this._bindAuthTiles();
      this._bindInputs();
      this._updatePasswordToggle(this._model.getProperty("/authMode"));
    },

    _cardHtml: function (id, iconCls, iconSvg, title, subtitle, body) {
      return `
        <div class="sl-card" id="sl-card-${id}">
          <div class="sl-card-header">
            <div class="sl-card-icon ${iconCls}">${iconSvg}</div>
            <div>
              <div class="sl-card-title">${title}</div>
              <div class="sl-card-subtitle">${subtitle}</div>
            </div>
          </div>
          <div class="sl-card-body">${body}</div>
        </div>`;
    },

    _connectionBody: function () {
      // Use a dropdown for destination selection
      const dests = this._model.getProperty("/destinations") || [];
      const selected = this._model.getProperty("/destinationName") || "";
      const options = dests.length
        ? dests.map(d => `<option value="${d.name}"${d.name === selected ? " selected" : ""}>${d.name} (${d.url || ""})</option>`).join("")
        : `<option value="">No destinations found</option>`;
      return `
        <div class="sl-field">
          <label class="sl-label" for="sl-destinationName">Destination Name <span class="sl-required" aria-hidden="true">*</span></label>
          <select id="sl-destinationName" class="sapMInputBase" aria-label="Destination Name" aria-required="true" style="width:100%;height:36px;padding:0 10px;box-sizing:border-box">
            ${options}
          </select>
          <div class="sl-hint" id="sl-destinationName-hint">BTP Destination name as configured in the BTP Cockpit or default-env.json</div>
        </div>
        <div class="sl-field">
          <label class="sl-label" for="sl-directUrl">Direct URL <span style="font-weight:400;text-transform:none;font-size:0.72rem" aria-hidden="true">(optional — local / on-premise dev)</span></label>
          <input id="sl-directUrl" class="sapMInputBase" type="text" aria-label="Direct URL" aria-describedby="sl-directUrl-hint" value=""
            placeholder="http://s4hana01.example.local:50000" style="width:100%;height:36px;padding:0 10px;box-sizing:border-box"/>
          <div class="sl-hint" id="sl-directUrl-hint">Bypasses BTP connectivity. Use for local testing against on-premise systems.</div>
        </div>
        <div class="sl-field">
          <label class="sl-label" for="sl-odataPath">OData Service Path</label>
          <input id="sl-odataPath" class="sapMInputBase" type="text" aria-label="OData Service Path" aria-describedby="sl-odataPath-hint"
            value="/sap/opu/odata4/sap/api_purchaseorder_2/srvd_a2x/sap/purchaseorder/0001"
            style="width:100%;height:36px;padding:0 10px;box-sizing:border-box;font-family:monospace;font-size:0.78rem"/>
          <div class="sl-hint" id="sl-odataPath-hint">Default path for API_PURCHASEORDER_2 (OData v4).</div>
        </div>`;
    },

    _authBody: function () {
      const tiles = AUTH_MODES.map(m => `
        <div class="sl-auth-tile${m.key === "basic" ? " selected" : ""}" data-key="${m.key}" tabindex="0" role="radio" aria-checked="${m.key === "basic"}" aria-label="${m.name}">
          <input type="radio" name="authMode" value="${m.key}" ${m.key === "basic" ? "checked" : ""} aria-label="${m.name}"/>
          <div class="sl-auth-tile-icon ${m.cls}" aria-hidden="true">${m.icon}</div>
          <div class="sl-auth-tile-text">
            <div class="sl-auth-tile-name">${m.name}</div>
            <div class="sl-auth-tile-desc">${m.desc}</div>
          </div>
          <div class="sl-auth-checkmark" aria-hidden="true"></div>
        </div>`).join("");

      return `
        <div class="sl-auth-tiles">${tiles}</div>
        <div id="sl-cred-panel" class="sl-cred-panel hidden">
          <div class="sl-field">
            <label class="sl-label" for="sl-svcUser">SAP Username <span class="sl-required" aria-hidden="true">*</span></label>
            <input id="sl-svcUser" class="sapMInputBase" type="text" aria-label="SAP Username" aria-required="true"
              placeholder="e.g. SRV_SPENDLENS" style="width:100%;height:36px;padding:0 10px;box-sizing:border-box"/>
          </div>
          <div class="sl-field" style="margin-bottom:0">
            <label class="sl-label" for="sl-svcPass">SAP Password <span class="sl-required" aria-hidden="true">*</span></label>
            <div style="position:relative">
              <input id="sl-svcPass" class="sapMInputBase" type="password" aria-label="SAP Password" aria-required="true"
                placeholder="••••••••" style="width:100%;height:36px;padding:0 36px 0 10px;box-sizing:border-box"/>
              <button aria-label="Show or hide password" onclick="(function(b){var i=document.getElementById('sl-svcPass');i.type=i.type==='password'?'text':'password';b.textContent=i.type==='password'?'👁':'🙈'})(this)"
                style="position:absolute;right:8px;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;font-size:1rem;padding:0;line-height:1">👁</button>
            </div>
          </div>
        </div>
        <div id="sl-auth-info" class="sl-hint" style="margin-top:0.75rem;padding:0.6rem 0.8rem;background:#f0f7ff;border-radius:8px;border-left:3px solid #1e88e5">
          Users authenticate with their own SAP credentials at login. No passwords stored in this app.
        </div>`;
    },

    _statusBody: function () {
      return `
        <div id="sl-test-result" class="sl-test-result untested">
          <div class="sl-test-icon">🔌</div>
          <div>
            <div class="sl-test-title">Not yet tested</div>
            <div class="sl-test-msg">Click <strong>Test Connection</strong> to verify access to your S/4HANA system.</div>
          </div>
        </div>
        <div style="margin-top:1.25rem">
          <div class="sl-info-row"><span class="sl-info-key">Destination</span><span class="sl-info-value" id="sl-info-dest">—</span></div>
          <div class="sl-info-row"><span class="sl-info-key">Auth Mode</span><span class="sl-info-value" id="sl-info-auth">—</span></div>
          <div class="sl-info-row"><span class="sl-info-key">Last Tested</span><span class="sl-info-value" id="sl-info-tested">Never</span></div>
          <div class="sl-info-row"><span class="sl-info-key">Response Time</span><span class="sl-info-value" id="sl-info-ms">—</span></div>
          <div class="sl-info-row"><span class="sl-info-key">System Info</span><span class="sl-info-value" id="sl-info-sys" style="font-size:0.7rem;max-width:200px;text-overflow:ellipsis;overflow:hidden">—</span></div>
        </div>`;
    },

    // ── DOM event wiring ────────────────────────────────────────────────────

    _bindAuthTiles: function () {
      document.querySelectorAll(".sl-auth-tile").forEach(tile => {
        const activate = () => {
          document.querySelectorAll(".sl-auth-tile").forEach(t => {
            t.classList.remove("selected");
            t.setAttribute("aria-checked", "false");
            t.querySelector("input[type=radio]").checked = false;
          });
          tile.classList.add("selected");
          tile.setAttribute("aria-checked", "true");
          tile.querySelector("input[type=radio]").checked = true;
          const key = tile.dataset.key;
          this._model.setProperty("/authMode", key);
          this._updatePasswordToggle(key);
        };
        tile.addEventListener("click", activate);
        tile.addEventListener("keydown", e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); activate(); } });
      });
    },

    _bindInputs: function () {
      const bind = (id, prop) => {
        const el = document.getElementById(id);
        if (el) {
          el.addEventListener("input", () => this._model.setProperty(prop, el.value));
          const v = this._model.getProperty(prop);
          if (v) el.value = v;
        }
      };
      // Dropdown for destinationName
      const destEl = document.getElementById("sl-destinationName");
      if (destEl) {
        destEl.addEventListener("change", () => this._model.setProperty("/destinationName", destEl.value));
        const v = this._model.getProperty("/destinationName");
        if (v) destEl.value = v;
      }
      bind("sl-directUrl",       "/directUrl");
      bind("sl-odataPath",       "/odataPath");
      bind("sl-svcUser",         "/serviceUsername");
      bind("sl-svcPass",         "/servicePassword");
    },

    _updatePasswordToggle: function (mode) {
      const cred = document.getElementById("sl-cred-panel");
      const info = document.getElementById("sl-auth-info");
      if (!cred || !info) return;
      if (mode === "service") {
        cred.classList.remove("hidden");
        info.style.display = "none";
      } else {
        cred.classList.add("hidden");
        info.style.display = "block";
        info.textContent = mode === "basic"
          ? "Users authenticate with their own SAP credentials at login. No passwords stored in this app."
          : "No credentials required. The BTP destination handles authentication via SSO (SAML / OAuth).";
      }
      const authEl = document.getElementById("sl-info-auth");
      if (authEl) authEl.textContent = { basic: "Basic Auth", principal: "Principal Propagation", service: "Service User" }[mode] || mode;
    },

    // ── Load config from backend ────────────────────────────────────────────

    _loadConfig: async function () {
      try {
        const res = await fetch("/config/Config('main')", { headers: { Accept: "application/json" } });
        if (!res.ok) return;
        const data = await res.json();

        this._model.setProperty("/destinationName", data.destinationName || "S4D");
        this._model.setProperty("/directUrl",       data.directUrl       || "");
        this._model.setProperty("/odataPath",       data.odataPath       || "");
        this._model.setProperty("/authMode",        data.authMode        || "basic");

        this._syncDomFromModel();
        this._selectAuthTile(data.authMode || "basic");
        this._updatePasswordToggle(data.authMode || "basic");

        if (data.lastTestStatus && data.lastTestStatus !== "untested") {
          this._renderTestResult(data.lastTestStatus, data.lastTestMessage, data.lastTestDurationMs, "", data.lastTestedAt);
        }
      } catch (e) {
        console.warn("Config load failed — using defaults", e);
      }
    },

    _syncDomFromModel: function () {
      const set = (id, prop) => {
        const el = document.getElementById(id);
        const v  = this._model.getProperty(prop);
        if (el && v !== undefined) el.value = v;
      };
      set("sl-destinationName", "/destinationName");
      set("sl-directUrl",       "/directUrl");
      set("sl-odataPath",       "/odataPath");
      const destEl = document.getElementById("sl-info-dest");
      if (destEl) destEl.textContent = this._model.getProperty("/destinationName") || "S4D";
    },

    _selectAuthTile: function (key) {
      document.querySelectorAll(".sl-auth-tile").forEach(t => {
        const isMe = t.dataset.key === key;
        t.classList.toggle("selected", isMe);
        t.setAttribute("aria-checked", String(isMe));
        t.querySelector("input[type=radio]").checked = isMe;
      });
    },

    // ── Save ──────────────────────────────────────────────────────────────────

    onSave: async function () {
      const strip = this.byId("msgStrip");
      const body = {
        destinationName: document.getElementById("sl-destinationName")?.value || "S4D",
        directUrl:       document.getElementById("sl-directUrl")?.value || "",
        odataPath:       document.getElementById("sl-odataPath")?.value || "",
        authMode:        this._model.getProperty("/authMode"),
        serviceUsername: document.getElementById("sl-svcUser")?.value || "",
        servicePassword: document.getElementById("sl-svcPass")?.value || "",
      };

      if (!body.destinationName) {
        this._showMsg(strip, "error", "Destination Name is required.");
        return;
      }
      if (body.authMode === "service" && !body.serviceUsername) {
        this._showMsg(strip, "error", "Service Username is required for Service User mode.");
        return;
      }

      try {
        this.byId("btnSave").setBusy(true);
        const res = await fetch("/config/Config('main')", {
          method:  "PUT",
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify(body),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err?.error?.message || `HTTP ${res.status}`);
        }
        this._showMsg(strip, "success", "Configuration saved successfully.");
        this.byId("lastSavedText").setText(`Saved ${new Date().toLocaleTimeString()}`);
        const destEl = document.getElementById("sl-info-dest");
        if (destEl) destEl.textContent = body.destinationName;
        this._updatePasswordToggle(body.authMode);
      } catch (e) {
        this._showMsg(strip, "error", `Save failed: ${e.message}`);
      } finally {
        this.byId("btnSave").setBusy(false);
      }
    },

    // ── Test connection ───────────────────────────────────────────────────────

    onTest: async function () {
      const btnTest = this.byId("btnTest");
      btnTest.setBusy(true);
      this._setStatusDot("testing", "Testing…");
      this._renderTestResult("testing", "Connecting to S/4HANA…", 0, "");

      const body = {
        destinationName: document.getElementById("sl-destinationName")?.value,
        directUrl:       document.getElementById("sl-directUrl")?.value,
        authMode:        this._model.getProperty("/authMode"),
        serviceUsername: document.getElementById("sl-svcUser")?.value || "",
        servicePassword: document.getElementById("sl-svcPass")?.value || "",
      };

      try {
        const res  = await fetch("/config/TestConnection", {
          method:  "POST",
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify(body),
        });
        const data   = await res.json();
        const result = data?.value || data;
        this._setStatusDot(result.status, result.status === "ok" ? "Connected" : "Connection failed");
        this._renderTestResult(result.status, result.message, result.durationMs, result.systemInfo, new Date().toISOString());
      } catch (e) {
        this._setStatusDot("error", "Error");
        this._renderTestResult("error", e.message, 0, "");
      } finally {
        btnTest.setBusy(false);
      }
    },

    // ── Helpers ───────────────────────────────────────────────────────────────

    _setStatusDot: function (status, label) {
      const dot = document.getElementById("sl-dot");
      const lbl = document.getElementById("sl-status-label");
      if (dot) dot.className = `sl-status-dot ${status}`;
      if (lbl) lbl.textContent = label;
    },

    _renderTestResult: function (status, message, durationMs, systemInfo, testedAt) {
      const el = document.getElementById("sl-test-result");
      if (!el) return;
      const icons  = { untested: "🔌", testing: "⏳", ok: "✅", error: "❌" };
      const titles = { untested: "Not tested", testing: "Testing…", ok: "Connection successful", error: "Connection failed" };
      el.className = `sl-test-result ${status}`;
      el.innerHTML = `
        <div class="sl-test-icon">${icons[status] || "❓"}</div>
        <div>
          <div class="sl-test-title">${titles[status] || status}</div>
          <div class="sl-test-msg">${message || ""}</div>
          ${systemInfo  ? `<div class="sl-test-meta">${systemInfo}</div>` : ""}
          ${durationMs  ? `<div class="sl-test-meta">Response time: ${durationMs} ms</div>` : ""}
        </div>`;
      const fmt = ts => ts ? new Date(ts).toLocaleString() : "Never";
      const s   = id => document.getElementById(id);
      if (s("sl-info-tested")) s("sl-info-tested").textContent = fmt(testedAt);
      if (s("sl-info-ms"))     s("sl-info-ms").textContent     = durationMs ? `${durationMs} ms` : "—";
      if (s("sl-info-sys"))    s("sl-info-sys").textContent    = systemInfo || "—";
    },

    _showMsg: function (strip, type, text) {
      strip.setType({ success: "Success", error: "Error", warning: "Warning", info: "Information" }[type] || "Information");
      strip.setText(text);
      strip.setVisible(true);
    },

    // ── SVG icons (inline) ───────────────────────────────────────────────────
    _iconPlug:  () => `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 7V3h-2v4h-4V3H8v4a4 4 0 0 0 3 3.87V20h2v-9.13A4 4 0 0 0 16 7z"/></svg>`,
    _iconLock:  () => `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1a5 5 0 0 0-5 5v2H5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2h-2V6a5 5 0 0 0-5-5zm0 2a3 3 0 0 1 3 3v2H9V6a3 3 0 0 1 3-3zm0 9a2 2 0 1 1 0 4 2 2 0 0 1 0-4z"/></svg>`,
    _iconCheck: () => `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 1 0 0 20A10 10 0 0 0 12 2zm-1 15l-4-4 1.41-1.41L11 14.17l6.59-6.59L19 9l-8 8z"/></svg>`,
  });
});
