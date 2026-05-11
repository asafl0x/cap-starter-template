sap.ui.define([
  'sap/ui/core/mvc/Controller'
], function (Controller) {
  'use strict';

  const ROLES = [
    {
      name:        'SpendLens Viewer',
      template:    'SpendLensViewer',
      badge:       'sl-badge-info',
      description: 'Read-only access to all dashboards, analytics, PO Monitor, and Suppliers.',
      permissions: [
        'View Dashboard, Analytics, PO Monitor, Suppliers',
        'View active spend limits (read-only)',
        'Export CSV from any table'
      ]
    },
    {
      name:        'SpendLens Manager',
      template:    'SpendLensManager',
      badge:       'sl-badge-warning',
      description: 'All Viewer permissions plus spend limit management.',
      permissions: [
        'All Viewer permissions',
        'Create, edit, and delete spend limits (alerts)',
        'Configure per-limit auto-refresh intervals'
      ]
    },
    {
      name:        'SpendLens Administrator',
      template:    'SpendLensAdmin',
      badge:       'sl-badge-error',
      description: 'Full access including system configuration and audit log.',
      permissions: [
        'All Manager permissions',
        'Configure S/4HANA connection and destination',
        'Configure CapEx/OpEx classification and org-unit labels',
        'View Audit Log'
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
            <p class="sl-page-subtitle">SpendLens uses SAP BTP XSUAA for authentication and authorization</p>
          </div>
        </div>

        <div class="sl-settings-form" style="max-width:820px">

          <div style="padding:14px 18px;background:var(--sl-info-bg);border-left:4px solid var(--sl-info);border-radius:0 6px 6px 0;margin-bottom:24px;font-size:13px;line-height:1.6">
            <strong>How to assign roles</strong><br>
            Role assignments are managed in <strong>SAP BTP Cockpit</strong> — no local user accounts exist in SpendLens.
            <ol style="margin:8px 0 0 0;padding-left:20px">
              <li style="margin-bottom:4px">Open your BTP subaccount → <strong>Security → Role Collections</strong></li>
              <li style="margin-bottom:4px">Select the role collection (e.g. <em>SpendLens Administrator</em>)</li>
              <li>Add users by email address or assign via an IdP user group</li>
            </ol>
          </div>

          <section class="sl-settings-section" style="margin-bottom:24px">
            <div class="sl-settings-section-header">
              <div class="sl-settings-section-title">Available Role Collections</div>
              <div class="sl-settings-section-desc">Defined in xs-security.json — deployed with the application</div>
            </div>
            <div style="border:1px solid var(--sl-border);border-radius:6px;overflow:hidden">
              ${rolesHtml}
              <div style="padding:12px 20px;background:var(--sl-bg);font-size:11px;color:var(--sl-text-muted)">
                Role collections are cumulative — an Administrator also has all Viewer and Manager permissions.
              </div>
            </div>
          </section>

          <section class="sl-settings-section">
            <div class="sl-settings-section-header">
              <div class="sl-settings-section-title">Scope Hierarchy</div>
              <div class="sl-settings-section-desc">XSUAA scopes defined in xs-security.json</div>
            </div>
            <div class="sl-settings-section-body">
              <div style="font-size:12px;font-family:monospace;background:var(--sl-bg);border:1px solid var(--sl-border);border-radius:6px;padding:14px 16px;line-height:1.8;white-space:pre">$XSAPPNAME.View    → read-only dashboards and exports
$XSAPPNAME.Manage  → spend limit create / edit / delete  (+ View)
$XSAPPNAME.Admin   → settings, audit log                 (+ View + Manage)</div>
            </div>
          </section>

        </div>`;
    }
  });
});
