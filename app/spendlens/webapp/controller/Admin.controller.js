sap.ui.define([
  'sap/ui/core/mvc/Controller',
  'spendlens/app/lib/ApiClient'
], function (Controller, Api) {
  'use strict';

  const ROLES = ['SpendAdmin', 'SpendManager', 'SpendViewer'];
  const DIMS  = ['CompanyCode', 'Plant', 'PurchasingOrganization'];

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

    // ── Main render ───────────────────────────────────────────────────────────

    async _render() {
      const el = document.getElementById('sl-admin');
      if (!el) return;
      el.setAttribute('data-sl-admin', '');
      el.__ctrl = this;

      el.innerHTML = `
        <div class="sl-page-header">
          <div>
            <h1 class="sl-page-title">User Management</h1>
            <p class="sl-page-subtitle">Application users for service-account authentication mode</p>
          </div>
          <div style="display:flex;gap:8px;align-items:flex-end;padding-bottom:2px">
            <button class="sl-btn sl-btn-primary sl-btn-sm" onclick="document.querySelector('[data-sl-admin]').__ctrl._showCreateForm()">+ Add User</button>
          </div>
        </div>

        <div id="sl-admin-msg" style="display:none;margin-bottom:12px"></div>

        <div id="sl-admin-mode-banner" class="sl-admin-mode-banner"></div>

        <div id="sl-admin-create-form" class="sl-settings-section" style="display:none;margin-bottom:16px">
          <div class="sl-settings-section-header">
            <div class="sl-settings-section-title">New User</div>
          </div>
          <div class="sl-settings-section-body">
            <div class="sl-form-row">
              <div class="sl-form-label">Username <span class="sl-required">*</span></div>
              <div class="sl-form-control"><input id="sl-new-username" class="sl-input" type="text" placeholder="john.doe" autocomplete="off"/></div>
            </div>
            <div class="sl-form-row">
              <div class="sl-form-label">Password <span class="sl-required">*</span></div>
              <div class="sl-form-control"><input id="sl-new-password" class="sl-input" type="password" placeholder="Min. 8 characters" autocomplete="new-password"/></div>
            </div>
            <div class="sl-form-row">
              <div class="sl-form-label">Display Name</div>
              <div class="sl-form-control"><input id="sl-new-displayname" class="sl-input" type="text" placeholder="John Doe"/></div>
            </div>
            <div class="sl-form-row">
              <div class="sl-form-label">Email</div>
              <div class="sl-form-control"><input id="sl-new-email" class="sl-input" type="email" placeholder="john.doe@company.com"/></div>
            </div>
            <div class="sl-form-row">
              <div class="sl-form-label">Role</div>
              <div class="sl-form-control">
                <select id="sl-new-role" class="sl-input" style="height:36px">
                  ${ROLES.map(r => `<option value="${r}">${r}</option>`).join('')}
                </select>
              </div>
            </div>
            <div style="display:flex;gap:8px;margin-top:12px">
              <button class="sl-btn sl-btn-primary sl-btn-sm" onclick="document.querySelector('[data-sl-admin]').__ctrl._createUser()">Create</button>
              <button class="sl-btn sl-btn-ghost sl-btn-sm" onclick="document.querySelector('[data-sl-admin]').__ctrl._hideCreateForm()">Cancel</button>
            </div>
          </div>
        </div>

        <div id="sl-admin-users">
          <div class="sl-empty" style="padding:32px"><div class="sl-empty-icon">⏳</div><div>Loading users…</div></div>
        </div>`;

      await this._loadAuthMode();
      await this._loadUsers();
    },

    // ── Auth mode banner ──────────────────────────────────────────────────────

    async _loadAuthMode() {
      try {
        const cfg = await Api.getConfig();
        const mode = cfg?.authMode || 'basic';
        const banner = document.getElementById('sl-admin-mode-banner');
        if (!banner) return;
        if (mode === 'service') {
          banner.innerHTML = `
            <div class="sl-admin-mode-info success">
              <strong>Service Account Mode active.</strong> Users below authenticate with their SpendLens credentials.
              Roles control access; org-unit scopes restrict visible data.
            </div>`;
        } else {
          banner.innerHTML = `
            <div class="sl-admin-mode-info info">
              <strong>Auth mode: ${mode}.</strong>
              In <em>basic</em> or <em>principal propagation</em> mode, users authenticate via SAP/BTP directly.
              The user list below is not used for authentication — role assignments are managed in BTP Cockpit
              or SAP Role Management.
            </div>`;
        }
      } catch { /* silent */ }
    },

    // ── CSRF token (needed for write ops in production with XSUAA) ───────────

    async _csrf() {
      if (this._csrfToken) return this._csrfToken;
      try {
        const r = await fetch('/admin/', { method: 'GET', headers: { 'x-csrf-token': 'fetch' } });
        this._csrfToken = r.headers.get('x-csrf-token') || '';
      } catch { this._csrfToken = ''; }
      return this._csrfToken;
    },

    // ── Load users ────────────────────────────────────────────────────────────

    async _loadUsers() {
      const el = document.getElementById('sl-admin-users');
      if (!el) return;
      try {
        const res = await fetch('/admin/Users?$expand=roles($expand=scopes)&$orderby=username');
        if (res.status === 403) {
          el.innerHTML = `
            <div class="sl-empty" style="padding:48px;text-align:center">
              <div class="sl-empty-icon" style="font-size:2rem">🔒</div>
              <div class="sl-empty-title">Admin access required</div>
              <div style="color:var(--sl-text-muted);margin-top:8px;max-width:360px">
                You need the <strong>Admin</strong> role to manage users.
                Contact your SpendLens administrator to request access.
              </div>
            </div>`;
          return;
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const users = data?.value ?? data ?? [];
        el.innerHTML = this._renderUsersTable(users);
      } catch (e) {
        el.innerHTML = `<div class="sl-empty"><div class="sl-empty-icon">⚠</div><div>${this._esc(e.message)}</div></div>`;
      }
    },

    // ── Render users table ────────────────────────────────────────────────────

    _renderUsersTable(users) {
      if (!users.length) {
        return `<div class="sl-empty" style="padding:48px;text-align:center">
          <div class="sl-empty-icon" style="font-size:2rem">👤</div>
          <div class="sl-empty-title">No users yet</div>
          <div style="color:var(--sl-text-muted);margin-top:8px">Click <strong>Add User</strong> to create the first SpendLens user.</div>
        </div>`;
      }

      const rows = users.map(u => {
        const roles = (u.roles || []).map(r => {
          const scopes = (r.scopes || []).map(s => `${s.dimension}:${s.value}`).join(', ');
          return `<span class="sl-badge sl-badge-${r.role === 'SpendAdmin' ? 'error' : r.role === 'SpendManager' ? 'warning' : 'info'}" style="margin:1px">
            ${r.role}${scopes ? ` <span style="font-weight:400;opacity:.75">[${scopes}]</span>` : ''}
          </span>`;
        }).join(' ') || '<span style="color:var(--sl-text-muted);font-size:12px">No role</span>';

        const lastLogin = u.lastLogin ? new Date(u.lastLogin).toLocaleString() : '—';
        const activeBtn = u.isActive
          ? `<button class="sl-badge sl-badge-success" style="cursor:pointer;border:none" onclick="document.querySelector('[data-sl-admin]').__ctrl._toggleActive('${u.ID}', false)" title="Deactivate user">Active</button>`
          : `<button class="sl-badge sl-badge-neutral" style="cursor:pointer;border:none" onclick="document.querySelector('[data-sl-admin]').__ctrl._toggleActive('${u.ID}', true)" title="Activate user">Inactive</button>`;

        return `
          <tr>
            <td><strong>${u.username}</strong>${u.createdBy ? `<div style="font-size:10px;color:var(--sl-text-muted)">by ${u.createdBy}</div>` : ''}</td>
            <td>${u.displayName || '—'}</td>
            <td style="font-size:12px">${u.email || '—'}</td>
            <td>${activeBtn}</td>
            <td style="max-width:260px">${roles}</td>
            <td style="font-size:12px;white-space:nowrap">${lastLogin}</td>
            <td style="white-space:nowrap">
              <button class="sl-btn sl-btn-ghost sl-btn-sm" style="padding:2px 8px;font-size:11px"
                onclick="document.querySelector('[data-sl-admin]').__ctrl._showPasswordDialog('${u.ID}','${u.username.replace(/'/g,"\\'")}')">🔑 Password</button>
              <button class="sl-btn sl-btn-ghost sl-btn-sm" style="padding:2px 8px;font-size:11px;margin-left:4px"
                onclick="document.querySelector('[data-sl-admin]').__ctrl._showRoleDialog('${u.ID}','${u.username.replace(/'/g,"\\'")}')">🎭 Roles</button>
              <button class="sl-btn sl-btn-danger sl-btn-sm" style="padding:2px 8px;font-size:11px;margin-left:4px"
                onclick="document.querySelector('[data-sl-admin]').__ctrl._deleteUser('${u.ID}','${u.username.replace(/'/g,"\\'")}')">🗑</button>
            </td>
          </tr>`;
      }).join('');

      return `
        <div class="sl-table-wrap">
          <table class="sl-table" aria-label="Users">
            <thead><tr>
              <th>Username</th><th>Display Name</th><th>Email</th>
              <th>Status</th><th>Roles &amp; Scopes</th><th>Last Login</th><th>Actions</th>
            </tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>`;
    },

    // ── Create user ───────────────────────────────────────────────────────────

    _showCreateForm() {
      const f = document.getElementById('sl-admin-create-form');
      if (f) { f.style.display = 'block'; document.getElementById('sl-new-username')?.focus(); }
    },

    _hideCreateForm() {
      const f = document.getElementById('sl-admin-create-form');
      if (f) { f.style.display = 'none'; ['sl-new-username','sl-new-password','sl-new-displayname','sl-new-email'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; }); }
    },

    async _createUser() {
      const v = id => document.getElementById(id)?.value?.trim() || '';
      const username = v('sl-new-username');
      const password = document.getElementById('sl-new-password')?.value || '';
      const displayName = v('sl-new-displayname');
      const email = v('sl-new-email');
      const role = document.getElementById('sl-new-role')?.value;

      if (!username) { this._showMsg('Username is required', 'error'); return; }
      if (password.length < 8) { this._showMsg('Password must be at least 8 characters', 'error'); return; }

      try {
        const csrf = await this._csrf();
        const res = await fetch('/admin/CreateUser', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-csrf-token': csrf },
          body: JSON.stringify({ username, password, displayName, email, role })
        });
        if (!res.ok) { const j = await res.json().catch(() => ({})); throw new Error(j?.error?.message || `HTTP ${res.status}`); }
        this._hideCreateForm();
        this._showMsg(`User "${username}" created`, 'success');
        await this._loadUsers();
      } catch (e) { this._showMsg(e.message, 'error'); }
    },

    // ── Toggle active ─────────────────────────────────────────────────────────

    async _toggleActive(userId, activate) {
      try {
        const csrf = await this._csrf();
        const res = await fetch(`/admin/Users(${userId})`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', 'x-csrf-token': csrf },
          body: JSON.stringify({ isActive: activate })
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        await this._loadUsers();
      } catch (e) { this._showMsg(e.message, 'error'); }
    },

    // ── Delete user ───────────────────────────────────────────────────────────

    async _deleteUser(userId, username) {
      if (!window.confirm(`Delete user "${username}"? This cannot be undone.`)) return;
      try {
        const csrf = await this._csrf();
        const res = await fetch(`/admin/Users(${userId})`, { method: 'DELETE', headers: { 'x-csrf-token': csrf } });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        this._showMsg(`User "${username}" deleted`, 'success');
        await this._loadUsers();
      } catch (e) { this._showMsg(e.message, 'error'); }
    },

    // ── Password dialog ───────────────────────────────────────────────────────

    _showPasswordDialog(userId, username) {
      const existing = document.getElementById('sl-pw-dialog');
      if (existing) existing.remove();

      const d = document.createElement('div');
      d.id = 'sl-pw-dialog';
      d.className = 'sl-dialog-overlay';
      d.innerHTML = `
        <div class="sl-dialog">
          <div class="sl-dialog-header">Set password for <strong>${username}</strong></div>
          <div class="sl-dialog-body">
            <input id="sl-pw-new" class="sl-input" type="password" placeholder="New password (min 8 chars)" autocomplete="new-password" style="width:100%;margin-bottom:8px"/>
            <input id="sl-pw-confirm" class="sl-input" type="password" placeholder="Confirm password" autocomplete="new-password" style="width:100%"/>
          </div>
          <div class="sl-dialog-footer">
            <button class="sl-btn sl-btn-primary sl-btn-sm" onclick="document.querySelector('[data-sl-admin]').__ctrl._setPassword('${userId}','${username}')">Set Password</button>
            <button class="sl-btn sl-btn-ghost sl-btn-sm" onclick="document.getElementById('sl-pw-dialog').remove()">Cancel</button>
          </div>
        </div>`;
      document.body.appendChild(d);
      document.getElementById('sl-pw-new')?.focus();
    },

    async _setPassword(userId, username) {
      const pw  = document.getElementById('sl-pw-new')?.value || '';
      const pw2 = document.getElementById('sl-pw-confirm')?.value || '';
      if (pw.length < 8) { this._showMsg('Password must be at least 8 characters', 'error'); return; }
      if (pw !== pw2)    { this._showMsg('Passwords do not match', 'error'); return; }
      try {
        const csrf = await this._csrf();
        const res = await fetch('/admin/SetPassword', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-csrf-token': csrf },
          body: JSON.stringify({ userId, password: pw })
        });
        if (!res.ok) { const j = await res.json().catch(() => ({})); throw new Error(j?.error?.message || `HTTP ${res.status}`); }
        document.getElementById('sl-pw-dialog')?.remove();
        this._showMsg(`Password updated for "${username}"`, 'success');
      } catch (e) { this._showMsg(e.message, 'error'); }
    },

    // ── Role dialog ───────────────────────────────────────────────────────────

    _showRoleDialog(userId, username) {
      const existing = document.getElementById('sl-role-dialog');
      if (existing) existing.remove();

      const roleOpts = ROLES.map(r => `<option value="${r}">${r}</option>`).join('');
      const dimOpts  = DIMS.map(d => `<option value="${d}">${d}</option>`).join('');

      const d = document.createElement('div');
      d.id = 'sl-role-dialog';
      d.className = 'sl-dialog-overlay';
      d.innerHTML = `
        <div class="sl-dialog" style="max-width:480px">
          <div class="sl-dialog-header">Assign role to <strong>${username}</strong></div>
          <div class="sl-dialog-body">
            <div class="sl-form-row" style="margin-bottom:12px">
              <div class="sl-form-label">Role</div>
              <div class="sl-form-control">
                <select id="sl-role-sel" class="sl-input" style="height:36px">${roleOpts}</select>
              </div>
            </div>
            <div style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.04em;color:var(--sl-text-muted);margin-bottom:8px">
              Org-unit Scope <span style="font-weight:400;opacity:.7">(optional — empty = all units)</span>
            </div>
            <div class="sl-form-row">
              <div class="sl-form-label">Dimension</div>
              <div class="sl-form-control">
                <select id="sl-scope-dim" class="sl-input" style="height:36px">${dimOpts}</select>
              </div>
            </div>
            <div class="sl-form-row">
              <div class="sl-form-label">Value</div>
              <div class="sl-form-control">
                <input id="sl-scope-val" class="sl-input" type="text" placeholder="e.g. 1000  (leave empty for no scope)"/>
              </div>
            </div>
          </div>
          <div class="sl-dialog-footer">
            <button class="sl-btn sl-btn-primary sl-btn-sm"
              onclick="document.querySelector('[data-sl-admin]').__ctrl._addRole('${userId}','${username}')">Add Role</button>
            <button class="sl-btn sl-btn-ghost sl-btn-sm"
              onclick="document.getElementById('sl-role-dialog').remove()">Cancel</button>
          </div>
        </div>`;
      document.body.appendChild(d);
    },

    async _addRole(userId, username) {
      const role    = document.getElementById('sl-role-sel')?.value;
      const dim     = document.getElementById('sl-scope-dim')?.value;
      const scopeVal = document.getElementById('sl-scope-val')?.value?.trim();

      try {
        const csrf = await this._csrf();
        // Create role
        const roleRes = await fetch('/admin/Roles', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-csrf-token': csrf },
          body: JSON.stringify({ user_ID: userId, role })
        });
        if (!roleRes.ok) { const j = await roleRes.json().catch(() => ({})); throw new Error(j?.error?.message || `HTTP ${roleRes.status}`); }
        const created = await roleRes.json();
        const roleId  = created?.ID;

        // Create scope if value provided
        if (scopeVal && roleId) {
          await fetch('/admin/Scopes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-csrf-token': csrf },
            body: JSON.stringify({ userRole_ID: roleId, dimension: dim, value: scopeVal })
          });
        }

        document.getElementById('sl-role-dialog')?.remove();
        this._showMsg(`Role ${role} added to "${username}"`, 'success');
        await this._loadUsers();
      } catch (e) { this._showMsg(e.message, 'error'); }
    },

    // ── Message ───────────────────────────────────────────────────────────────

    _showMsg(text, type) {
      const el = document.getElementById('sl-admin-msg');
      if (!el) return;
      const cls = type === 'success' ? 'sl-badge-success' : 'sl-badge-error';
      el.style.display = 'block';
      el.innerHTML = `<div class="sl-badge ${cls}" style="padding:8px 12px;border-radius:6px;font-size:13px;width:100%;max-width:100%">${this._esc(text)}</div>`;
      if (type === 'success') setTimeout(() => { el.style.display = 'none'; }, 4000);
    },

    _esc(s) {
      return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
  });
});
