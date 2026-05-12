// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
sap.ui.define([
  'sap/ui/core/mvc/Controller'
], function (Controller) {
  'use strict';

  const ROLES = [
    {
      name:        'SpendLens User',
      template:    'SpendLens User',
      badge:       'sl-badge-info',
      description: 'Full access to all dashboards, analytics, PO Monitor, Suppliers, Spend Limits, Settings, and the Audit Log.',
      permissions: [
        'Dashboard, Analytics, PO Monitor, Suppliers, Spend Limits',
        'Create, edit, and delete spend limits',
        'Configure S/4HANA connection and destination',
        'Configure CapEx/OpEx classification and org-unit labels',
        'View Audit Log',
        'Export CSV and PPTX from any view'
      ]
    }
  ];

  return Controller.extend('spendlens.app.controller.Admin', {

    onInit() {
      const router = this.getOwnerComponent().getRouter();
      router.getRoute('admin').attachPatternMatched(this._onMatched, this);
    },

    async _onMatched() {
      await this._ensureDom();
      this._render();
    },

    _ensureDom() {
      return new Promise(resolve => {
        const check = () => { document.getElementById('sl-admin') ? resolve() : setTimeout(check, 60); };
        check();
      });
    },

    _render() {
      const el = document.getElementById('sl-admin');
      if (!el) return;

      const rolesHtml = ROLES.map(r => `
        <div style="padding:16px 20px;border-bottom:1px solid var(--sl-border)">
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
            <span class="sl-badge ${r.badge}" style="font-size:12px">${r.name}</span>
            <span style="font-size:11px;color:var(--sl-text-muted);font-family:monospace">${r.template}</span>
          </div>
          <p style="font-size:13px;color:var(--sl-text-muted);margin:0 0 8px 0">${r.description}</p>
          <ul style="margin:0;padding-left:18px;font-size:13px;color:var(--sl-text)">
            ${r.permissions.map(p => `<li style="margin-bottom:3px">${p}</li>`).join('')}
          </ul>
        </div>`).join('');

      el.innerHTML = `
        <div class="sl-page-header">
          <div>
            <h1 class="sl-page-title">Role Management</h1>
            <p class="sl-page-subtitle">ASAPIO Spend Lens uses SAP BTP XSUAA for authentication and authorization</p>
          </div>
        </div>

        <div class="sl-settings-form" style="max-width:820px">

          <div class="sl-warn-strip" style="margin-bottom:24px;font-size:13px;line-height:1.6">
            <span>ℹ</span>
            <div>
              <strong>Role assignments are managed in SAP BTP Cockpit</strong> — no local user accounts exist in SpendLens.<br>
              BTP Cockpit → Security → Role Collections → <em>SpendLens User</em> → Add users by email or IdP group.
            </div>
          </div>

          <section class="sl-settings-section" style="margin-bottom:24px">
            <div class="sl-settings-section-header">
              <div class="sl-settings-section-title">Role Collection</div>
              <div class="sl-settings-section-desc">Defined in xs-security.json — deployed with the application</div>
            </div>
            <div>
              ${rolesHtml}
            </div>
          </section>

          <section class="sl-settings-section">
            <div class="sl-settings-section-header">
              <div class="sl-settings-section-title">XSUAA Scope</div>
              <div class="sl-settings-section-desc">Single scope defined in xs-security.json</div>
            </div>
            <div class="sl-settings-section-body">
              <div style="font-size:12px;font-family:monospace;background:var(--sl-bg);border:1px solid var(--sl-border);border-radius:6px;padding:14px 16px;line-height:1.8">$XSAPPNAME.asapio.spendlens.user  → full access to all SpendLens features</div>
            </div>
          </section>

        </div>`;
    }
  });
});
