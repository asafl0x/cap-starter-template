sap.ui.define([
  'sap/ui/core/mvc/Controller',
  'spendlens/app/lib/Formatters'
], function (Controller, Fmt) {
  'use strict';

  const ENTITY_ICONS = {
    Config: '⚙',
    Alert:  '🔔',
    User:   '👤',
  };

  const ENTITY_DISPLAY = {
    Alert: 'Limit',
  };

  const ACTION_BADGE = {
    CREATE:          { cls: 'sl-badge-success', text: 'Create'    },
    UPDATE:          { cls: 'sl-badge-info',    text: 'Update'    },
    DELETE:          { cls: 'sl-badge-error',   text: 'Delete'    },
    TEST_CONNECTION: { cls: 'sl-badge-neutral', text: 'Test Conn' },
    DISMISS:         { cls: 'sl-badge-warning', text: 'Dismiss'   },
    SET_PASSWORD:    { cls: 'sl-badge-warning', text: 'Pwd Reset' },
  };

  return Controller.extend('spendlens.app.controller.Audit', {

    onInit() {
      this._entries  = [];
      this._filter   = { entityType: '', action: '' };
      this._search   = '';
      this._page     = 0;          // 0-based page index
      this._pageSize = 100;        // entries per page

      const router = this.getOwnerComponent().getRouter();
      router.getRoute('audit').attachPatternMatched(this._onMatched, this);
    },

    async _onMatched() {
      await this._ensureDom();
      this._renderShell();
      this._load();
    },

    _ensureDom() {
      return new Promise(resolve => {
        const check = () => { document.getElementById('sl-audit') ? resolve() : setTimeout(check, 60); };
        check();
      });
    },

    // ── Shell ─────────────────────────────────────────────────────────────────

    _renderShell() {
      const el = document.getElementById('sl-audit');
      if (!el) return;
      el.setAttribute('data-sl-audit', '');
      el.__ctrl = this;

      el.innerHTML = `
        <div class="sl-page-header">
          <div>
            <h1 class="sl-page-title">Audit Log</h1>
            <p class="sl-page-subtitle">All write operations on configuration, alerts, and users</p>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <input type="search" id="sl-audit-search" placeholder="Search actor, description…"
              style="height:34px;padding:0 10px;border:1px solid var(--sl-border);border-radius:4px;font-size:13px;width:200px"
              oninput="document.querySelector('[data-sl-audit]').__ctrl._onSearch(this.value)"/>
            <select id="sl-audit-type" class="sl-input" style="height:34px;width:130px"
              onchange="document.querySelector('[data-sl-audit]').__ctrl._onTypeFilter(this.value)">
              <option value="">All entities</option>
              <option value="Config">Config</option>
              <option value="Alert">Limit</option>
              <option value="User">User</option>
            </select>
            <select id="sl-audit-action" class="sl-input" style="height:34px;width:130px"
              onchange="document.querySelector('[data-sl-audit]').__ctrl._onActionFilter(this.value)">
              <option value="">All actions</option>
              <option value="CREATE">Create</option>
              <option value="UPDATE">Update</option>
              <option value="DELETE">Delete</option>
              <option value="TEST_CONNECTION">Test Conn</option>
              <option value="DISMISS">Dismiss</option>
              <option value="SET_PASSWORD">Pwd Reset</option>
            </select>
            <button class="sl-btn sl-btn-ghost"
              onclick="document.querySelector('[data-sl-audit]').__ctrl._load()">↻ Refresh</button>
            <button class="sl-btn sl-btn-ghost"
              onclick="document.querySelector('[data-sl-audit]').__ctrl._exportCsv()">⬇ CSV</button>
          </div>
        </div>
        <div id="sl-audit-content"></div>`;
    },

    // ── Load ─────────────────────────────────────────────────────────────────

    async _load() {
      const content = document.getElementById('sl-audit-content');
      if (!content) return;
      content.innerHTML = '<div class="sl-empty" style="padding:32px"><div class="sl-empty-icon">⏳</div><div>Loading audit log…</div></div>';

      try {
        const skip = this._page * 500;
        const res = await fetch(`/audit/Log?$orderby=performedAt%20desc&$top=500&$skip=${skip}`, { headers: { Accept: 'application/json' } });
        if (!res.ok) {
          if (res.status === 403) throw new Error('Access denied — Audit Log requires authenticated access.');
          throw new Error(`HTTP ${res.status} ${res.statusText}`);
        }
        const data = await res.json();
        this._entries = data?.value ?? data ?? [];
        this._hasMore = this._entries.length === 500;
        this._render();
      } catch (e) {
        if (content) content.innerHTML = `<div class="sl-empty"><div class="sl-empty-icon">⚠</div><div class="sl-empty-title">Load failed</div><div>${this._esc(e.message)}</div></div>`;
      }
    },

    _prevPage() { if (this._page > 0) { this._page--; this._load(); } },
    _nextPage() { if (this._hasMore)   { this._page++; this._load(); } },

    // ── CSV export ─────────────────────────────────────────────────────────────

    _exportCsv() {
      const rows = this._filtered();
      if (!rows.length) return;
      const escape = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const header = ['Performed At','Actor','Entity Type','Entity Key','Action','Description','Changes'];
      const lines  = rows.map(e => [
        escape(e.performedAt), escape(e.actor), escape(e.entityType),
        escape(e.entityKey), escape(e.action), escape(e.description),
        escape(e.changes || '')
      ].join(','));
      const csv  = [header.join(','), ...lines].join('\r\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href = url;
      a.download = `AuditLog_${new Date().toISOString().slice(0,10)}.csv`;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      URL.revokeObjectURL(url);
    },

    // ── Filter / Search ──────────────────────────────────────────────────────

    _onSearch(val) {
      this._search = (val || '').toLowerCase().trim();
      this._page = 0;
      this._render();
    },

    _onTypeFilter(val) {
      this._filter.entityType = val;
      this._page = 0;
      this._render();
    },

    _onActionFilter(val) {
      this._filter.action = val;
      this._page = 0;
      this._render();
    },

    _filtered() {
      return this._entries.filter(e => {
        if (this._filter.entityType && e.entityType !== this._filter.entityType) return false;
        if (this._filter.action     && e.action     !== this._filter.action)     return false;
        if (this._search) {
          const hay = `${e.actor} ${e.description} ${e.entityKey} ${e.action}`.toLowerCase();
          if (!hay.includes(this._search)) return false;
        }
        return true;
      });
    },

    // ── Render ────────────────────────────────────────────────────────────────

    _render() {
      const content = document.getElementById('sl-audit-content');
      if (!content) return;

      const rows = this._filtered();
      if (!rows.length) {
        content.innerHTML = '<div class="sl-empty" style="padding:40px"><div class="sl-empty-icon">🗒</div><div class="sl-empty-title">No audit entries found</div><div style="color:var(--sl-text-muted)">Audit events appear here after configuration changes, alert edits, or user management actions.</div></div>';
        return;
      }

      const rowsHtml = rows.map(e => {
        const badge  = ACTION_BADGE[e.action] || { cls: 'sl-badge-neutral', text: e.action };
        const icon   = ENTITY_ICONS[e.entityType] || '📄';
        const changesHtml = e.changes ? this._renderChanges(e.changes) : '';
        return `
          <div class="sl-audit-entry">
            <div class="sl-audit-meta">
              <span class="sl-audit-time" title="${e.performedAt}">${this._relativeTime(e.performedAt)}</span>
              <span class="sl-audit-actor">${this._esc(e.actor)}</span>
            </div>
            <div class="sl-audit-body">
              <div class="sl-audit-title">
                <span class="sl-audit-entity-icon">${icon}</span>
                <span class="sl-badge ${badge.cls}">${badge.text}</span>
                <span class="sl-audit-entity-type">${this._esc(ENTITY_DISPLAY[e.entityType] || e.entityType)}</span>
                <span class="sl-audit-entity-key" title="Entity key">${this._esc(e.entityKey)}</span>
              </div>
              ${e.description ? `<div class="sl-audit-desc">${this._esc(e.description)}</div>` : ''}
              ${changesHtml}
            </div>
          </div>`;
      }).join('');

      const pageLabel  = `Page ${this._page + 1}`;
      const prevDisabled = this._page === 0 ? 'disabled' : '';
      const nextDisabled = !this._hasMore   ? 'disabled' : '';
      const paginationHtml = `
        <div class="sl-pagination-bar" style="justify-content:space-between;border-top:none;border-bottom:1px solid var(--sl-border)">
          <button class="sl-page-btn" ${prevDisabled}
            onclick="document.querySelector('[data-sl-audit]').__ctrl._prevPage()">← Prev</button>
          <span style="font-size:12px;color:var(--sl-text-muted)">${pageLabel} · ${rows.length} of ${this._entries.length} entries${this._entries.length !== rows.length ? ' (filtered)' : ''}</span>
          <button class="sl-page-btn" ${nextDisabled}
            onclick="document.querySelector('[data-sl-audit]').__ctrl._nextPage()">Next →</button>
        </div>`;

      content.innerHTML = `
        ${paginationHtml}
        <div class="sl-audit-list">${rowsHtml}</div>`;
    },

    _renderChanges(changesJson) {
      let changes;
      try { changes = JSON.parse(changesJson); } catch { return ''; }
      const entries = Object.entries(changes);
      if (!entries.length) return '';
      const rows = entries.map(([field, { old: oldVal, new: newVal }]) => `
        <div class="sl-audit-change">
          <span class="sl-audit-field">${this._esc(field)}</span>
          <span class="sl-audit-old">${this._esc(String(oldVal ?? '—'))}</span>
          <span class="sl-audit-arrow">→</span>
          <span class="sl-audit-new">${this._esc(String(newVal ?? '—'))}</span>
        </div>`).join('');
      return `<div class="sl-audit-changes">${rows}</div>`;
    },

    _relativeTime(iso) {
      if (!iso) return '—';
      const diff = Date.now() - new Date(iso).getTime();
      if (diff < 60000)    return 'just now';
      if (diff < 3600000)  return `${Math.floor(diff / 60000)} min ago`;
      if (diff < 86400000) return `${Math.floor(diff / 3600000)} h ago`;
      return Fmt.date(iso);
    },

    _esc(s) {
      return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }
  });
});
