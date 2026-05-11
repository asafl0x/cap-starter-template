sap.ui.define([
  'sap/ui/core/mvc/Controller',
  'spendlens/app/lib/ApiClient',
  'spendlens/app/lib/Formatters'
], function (Controller, Api, Fmt) {
  'use strict';

  const DIMENSIONS = [
    'CompanyCode','PurchasingOrganization','PurchasingGroup',
    'Plant','Supplier','MaterialGroup'
  ];

  const METRICS = [
    { key: 'totalNetAmount',          label: 'Total Spend'              },
    { key: 'openPOValue',             label: 'Open PO Value'            },
    { key: 'pendingReleaseValue',     label: 'Pending Release Value'    },
    { key: 'outstandingInvoiceValue', label: 'GR/IR Exposure'           },
    { key: 'overduePOCount',          label: 'Overdue PO Count'         },
    { key: 'pendingReleaseCount',     label: 'Pending Release Count'    },
  ];

  return Controller.extend('spendlens.app.controller.Alerts', {

    onInit() {
      this._loading   = false;
      this._saving    = false;
      this._alerts    = [];
      this._pollTimer = null;
      const router = this.getOwnerComponent().getRouter();
      router.getRoute('alerts').attachPatternMatched(this._onMatched, this);
    },

    onExit() {
      this._stopPolling();
    },

    async _onMatched() {
      await this._ensureDom();
      this._renderShell();
      this._load();
    },

    _ensureDom() {
      return new Promise(resolve => {
        const check = () => { document.getElementById('sl-alerts') ? resolve() : setTimeout(check, 60); };
        check();
      });
    },

    _renderShell() {
      const el = document.getElementById('sl-alerts');
      if (!el) return;
      el.setAttribute('data-sl-alerts', '');
      el.__ctrl = this;

      el.innerHTML = `
        <div class="sl-page-header">
          <div><h1 class="sl-page-title">Spend Limits</h1><p class="sl-page-subtitle">Visual thresholds on KPI tiles and charts — with optional breach notifications</p></div>
          <div style="display:flex;gap:8px">
            <button class="sl-btn sl-btn-ghost" onclick="document.querySelector('[data-sl-alerts]').__ctrl._evaluate()"
              aria-label="Evaluate all limits now">⚡ Evaluate Now</button>
            <button class="sl-btn sl-btn-primary" onclick="document.querySelector('[data-sl-alerts]').__ctrl._showCreateDialog()"
              aria-label="Create new limit">+ New Limit</button>
          </div>
        </div>
        <div id="sl-alerts-grid" class="sl-alert-grid"></div>
        <div style="margin-top:32px">
          <div class="sl-card">
            <div class="sl-card-header"><div class="sl-card-title">Breach History</div></div>
            <div class="sl-card-body" style="padding:0" id="sl-alert-history"></div>
          </div>
        </div>

        <!-- Create/Edit Dialog -->
        <div id="sl-alert-dialog" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,.4);z-index:999;align-items:center;justify-content:center">
          <div style="background:#fff;border-radius:8px;padding:24px;width:440px;max-width:96vw;box-shadow:0 8px 32px rgba(0,0,0,.18)">
            <h2 style="font-size:16px;font-weight:700;margin:0 0 16px" id="sl-alert-dialog-title">New Limit</h2>
            <div class="sl-field">
              <label class="sl-label" for="sl-al-label">Limit Name <span class="sl-required">*</span></label>
              <input id="sl-al-label" class="sl-input" type="text" placeholder="e.g. Monthly Spend Cap" aria-required="true"/>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:0 12px">
              <div class="sl-field">
                <label class="sl-label" for="sl-al-dim">Dimension</label>
                <select id="sl-al-dim" class="sl-input">
                  <option value="">— Global —</option>
                  ${DIMENSIONS.map(d => `<option value="${d}">${d}</option>`).join('')}
                </select>
              </div>
              <div class="sl-field">
                <label class="sl-label" for="sl-al-dimval">Value (blank = any)</label>
                <input id="sl-al-dimval" class="sl-input" type="text" placeholder="e.g. 1000"/>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:0 12px">
              <div class="sl-field">
                <label class="sl-label" for="sl-al-metric">Metric <span class="sl-required">*</span></label>
                <select id="sl-al-metric" class="sl-input" aria-required="true">
                  ${METRICS.map(m => `<option value="${m.key}">${m.label}</option>`).join('')}
                </select>
              </div>
              <div class="sl-field">
                <label class="sl-label" for="sl-al-period">Period</label>
                <select id="sl-al-period" class="sl-input">
                  <option value="MTD">Month to Date</option>
                  <option value="QTD">Quarter to Date</option>
                  <option value="YTD">Year to Date</option>
                  <option value="ROLLING90D">Rolling 90 Days</option>
                </select>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:0 12px">
              <div class="sl-field">
                <label class="sl-label" for="sl-al-threshold">Threshold <span class="sl-required">*</span></label>
                <input id="sl-al-threshold" class="sl-input" type="number" placeholder="e.g. 1000000" aria-required="true"/>
              </div>
              <div class="sl-field">
                <label class="sl-label" for="sl-al-currency">Currency</label>
                <input id="sl-al-currency" class="sl-input" type="text" placeholder="EUR" maxlength="5"/>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:0 12px">
              <div class="sl-field">
                <label class="sl-label" for="sl-al-warnAt">Warn at % of threshold</label>
                <input id="sl-al-warnAt" class="sl-input" type="number" min="1" max="100" step="1" placeholder="80"/>
              </div>
              <div class="sl-field">
                <label class="sl-label" for="sl-al-interval">Auto-refresh (min, 0=off)</label>
                <input id="sl-al-interval" class="sl-input" type="number" min="0" step="15" placeholder="0"/>
              </div>
            </div>
            <div class="sl-field">
              <label class="sl-label" for="sl-al-email">Notify Email (optional)</label>
              <input id="sl-al-email" class="sl-input" type="email" placeholder="you@company.com"/>
            </div>
            <div style="display:flex;gap:8px;margin-top:20px;justify-content:flex-end">
              <button class="sl-btn sl-btn-ghost" onclick="document.querySelector('[data-sl-alerts]').__ctrl._closeDialog()">Cancel</button>
              <button class="sl-btn sl-btn-primary" onclick="document.querySelector('[data-sl-alerts]').__ctrl._saveAlert()">Save Limit</button>
            </div>
          </div>
        </div>`;
    },

    // ── Load ──────────────────────────────────────────────────────────────────

    async _load() {
      const grid = document.getElementById('sl-alerts-grid');
      const hist = document.getElementById('sl-alert-history');
      if (grid) grid.innerHTML = '<div class="sl-empty"><div class="sl-empty-icon">⏳</div><div>Loading…</div></div>';

      try {
        const [alertsRes, histRes] = await Promise.allSettled([
          Api.getAlerts({ $orderby: 'isTriggered desc,label asc' }),
          Api.getAlertHistory({ $top: 30 })
        ]);
        const alerts  = alertsRes.status  === 'fulfilled' ? (alertsRes.value?.value  ?? []) : [];
        const history = histRes.status === 'fulfilled' ? (histRes.value?.value ?? []) : [];
        this._renderAlertCards(alerts);
        this._renderHistory(history);
      } catch (e) {
        if (grid) grid.innerHTML = `<div class="sl-empty"><div class="sl-empty-icon">⚠</div><div>${e.message}</div></div>`;
      }
    },

    // ── Alert cards ───────────────────────────────────────────────────────────

    _renderAlertCards(alerts) {
      this._alerts = alerts;
      this._startPolling();
      const grid = document.getElementById('sl-alerts-grid');
      if (!grid) return;
      if (!alerts.length) {
        grid.innerHTML = '<div class="sl-empty"><div class="sl-empty-icon">🔕</div><div class="sl-empty-title">No limits configured</div><div style="color:var(--sl-text-muted)">Create your first spend limit with the button above. Limits appear as progress bars on KPI tiles and dashed lines on charts.</div></div>';
        return;
      }
      grid.innerHTML = alerts.map(a => {
        const triggered  = a.isTriggered;
        const metaLabel  = METRICS.find(m => m.key === a.metric)?.label || a.metric;
        const hasActual  = a.lastActualValue != null && Number(a.threshold) > 0;
        const pct        = hasActual ? Math.min(150, (Number(a.lastActualValue) / Number(a.threshold)) * 100) : null;
        const fillPct    = pct != null ? Math.min(100, pct).toFixed(1) : 0;
        const warnAt     = a.warnAt ?? 80;
        const fillCls    = pct != null ? (pct >= 100 ? 'sl-limit-exceeded' : pct >= warnAt ? 'sl-limit-warn' : 'sl-limit-ok') : 'sl-limit-ok';
        const progressHtml = hasActual ? `
          <div class="sl-kpi-limit" title="${pct.toFixed(0)}% of threshold">
            <div class="sl-kpi-limit-bar">
              <div class="sl-kpi-limit-fill ${fillCls}" style="width:${fillPct}%"></div>
            </div>
            <span class="sl-kpi-limit-pct">${Fmt.compact(a.lastActualValue, a.currency)} / ${Fmt.compact(a.threshold, a.currency)} (${pct.toFixed(0)}%)</span>
          </div>` : '';
        return `
          <div class="sl-alert-card${triggered ? ' triggered' : ''}">
            <div class="sl-alert-card-header">
              <div>
                <div class="sl-alert-name">${a.label || a.metric || '—'}</div>
                <div class="sl-alert-meta">${a.dimension ? `${a.dimension}: ${a.dimensionValue || 'Any'}` : 'Global'} · ${metaLabel} · ${a.period || 'MTD'}</div>
              </div>
              <span class="sl-badge ${triggered ? 'sl-badge-error' : (a.isActive ? 'sl-badge-success' : 'sl-badge-neutral')}">
                ${triggered ? 'TRIGGERED' : (a.isActive ? 'Active' : 'Inactive')}
              </span>
            </div>
            <div>
              <div style="font-size:12px;color:var(--sl-text-muted)">Threshold</div>
              <div class="sl-alert-metric${triggered ? ' error' : ''}">${Fmt.compact(a.threshold, a.currency)}</div>
            </div>
            ${progressHtml}
            <div style="font-size:12px;color:var(--sl-text-muted)">
              Last evaluated: ${a.lastEvaluated ? Fmt.date(a.lastEvaluated) : 'Never'}
              ${a.lastTriggered ? ` · Last triggered: ${Fmt.date(a.lastTriggered)}` : ''}
            </div>
            <div class="sl-alert-actions">
              <button class="sl-btn sl-btn-ghost" style="font-size:12px"
                onclick="document.querySelector('[data-sl-alerts]').__ctrl._editAlert('${a.ID}')"
                aria-label="Edit alert ${a.label}">Edit</button>
              <button class="sl-btn sl-btn-ghost" style="font-size:12px"
                onclick="document.querySelector('[data-sl-alerts]').__ctrl._toggleAlert('${a.ID}', ${!a.isActive})"
                aria-label="${a.isActive ? 'Disable' : 'Enable'} alert ${a.label}">${a.isActive ? 'Disable' : 'Enable'}</button>
              <button class="sl-btn sl-btn-danger" style="font-size:12px"
                onclick="document.querySelector('[data-sl-alerts]').__ctrl._deleteAlert('${a.ID}')"
                aria-label="Delete alert ${a.label}">Delete</button>
            </div>
          </div>`;
      }).join('');
    },

    // ── History ───────────────────────────────────────────────────────────────

    _renderHistory(history) {
      const el = document.getElementById('sl-alert-history');
      if (!el) return;
      if (!history.length) {
        el.innerHTML = '<div class="sl-empty" style="padding:24px"><div class="sl-empty-icon">📜</div><div class="sl-empty-title">No breach history yet</div></div>';
        return;
      }
      const rows = history.map(h => `
        <tr>
          <td>${h.alert?.label || h.alert_ID || '—'}</td>
          <td>${Fmt.date(h.triggeredAt)}</td>
          <td class="sl-amount">${Fmt.compact(h.actualValue, h.currency)}</td>
          <td class="sl-amount">${Fmt.compact(h.thresholdValue, h.currency)}</td>
        </tr>`).join('');
      el.innerHTML = `
        <div class="sl-table-wrap" style="border:none;border-radius:0">
          <table class="sl-table" aria-label="Alert history">
            <thead><tr><th>Alert</th><th>Triggered At</th><th>Actual Value</th><th>Threshold</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>`;
    },

    // ── CRUD ──────────────────────────────────────────────────────────────────

    _showCreateDialog() {
      this._editingId = null;
      document.getElementById('sl-alert-dialog-title').textContent = 'New Limit';
      ['sl-al-label','sl-al-dim','sl-al-dimval','sl-al-metric','sl-al-threshold','sl-al-currency','sl-al-email','sl-al-warnAt','sl-al-interval']
        .forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
      document.getElementById('sl-al-dim').value    = '';
      document.getElementById('sl-al-metric').value = 'totalNetAmount';
      document.getElementById('sl-al-period').value = 'MTD';
      document.getElementById('sl-al-warnAt').value = '80';
      document.getElementById('sl-alert-dialog').style.display = 'flex';
      document.getElementById('sl-al-label').focus();
    },

    _editAlert(id) {
      const a = this._alerts.find(x => x.ID === id);
      this._editingId = id;
      document.getElementById('sl-alert-dialog-title').textContent = 'Edit Limit';
      if (a) {
        const set = (elId, val) => { const el = document.getElementById(elId); if (el) el.value = val ?? ''; };
        set('sl-al-label',    a.label);
        set('sl-al-dim',      a.dimension);
        set('sl-al-dimval',   a.dimensionValue);
        set('sl-al-metric',   a.metric);
        set('sl-al-threshold', a.threshold);
        set('sl-al-currency', a.currency || 'EUR');
        set('sl-al-email',    a.notifyEmail);
        set('sl-al-period',   a.period || 'MTD');
        set('sl-al-warnAt',   a.warnAt ?? 80);
        set('sl-al-interval', a.refreshIntervalMinutes || 0);
      }
      document.getElementById('sl-alert-dialog').style.display = 'flex';
      document.getElementById('sl-al-label').focus();
    },

    _closeDialog() {
      document.getElementById('sl-alert-dialog').style.display = 'none';
    },

    async _saveAlert() {
      if (this._saving) return;
      const label     = document.getElementById('sl-al-label')?.value?.trim();
      const metric    = document.getElementById('sl-al-metric')?.value;
      const threshold = parseFloat(document.getElementById('sl-al-threshold')?.value);
      if (!label)           { sap.m.MessageToast.show('Alert name is required'); return; }
      if (!metric)          { sap.m.MessageToast.show('Metric is required'); return; }
      if (isNaN(threshold)) { sap.m.MessageToast.show('Threshold must be a number'); return; }

      const saveBtn = document.querySelector('#sl-alert-dialog .sl-btn-primary');
      if (saveBtn) saveBtn.disabled = true;
      this._saving = true;

      const intervalRaw = parseInt(document.getElementById('sl-al-interval')?.value || '0', 10) || 0;
      const refreshIntervalMinutes = intervalRaw > 0 ? Math.max(15, intervalRaw) : 0;
      const warnAtRaw = parseInt(document.getElementById('sl-al-warnAt')?.value || '80', 10);
      const warnAt = Math.max(1, Math.min(100, isNaN(warnAtRaw) ? 80 : warnAtRaw));

      const body = {
        label,
        metric,
        threshold,
        dimension:      document.getElementById('sl-al-dim')?.value      || null,
        dimensionValue: document.getElementById('sl-al-dimval')?.value   || null,
        currency:       document.getElementById('sl-al-currency')?.value || 'EUR',
        notifyEmail:    document.getElementById('sl-al-email')?.value    || null,
        period:         document.getElementById('sl-al-period')?.value || 'MTD',
        dateField:      'CreationDate',
        isActive:       true,
        warnAt,
        refreshIntervalMinutes
      };

      try {
        if (this._editingId) {
          await Api.updateAlert(this._editingId, body);
        } else {
          await Api.createAlert(body);
        }
        this._closeDialog();
        this._load();
      } catch (e) {
        sap.m.MessageToast.show('Save failed: ' + e.message);
      } finally {
        this._saving = false;
        if (saveBtn) saveBtn.disabled = false;
      }
    },

    async _toggleAlert(id, active) {
      try {
        await Api.updateAlert(id, { isActive: active });
        this._load();
      } catch (e) {
        sap.m.MessageToast.show('Update failed: ' + e.message);
      }
    },

    async _deleteAlert(id) {
      if (!window.confirm('Delete this alert?')) return;
      try {
        await Api.deleteAlert(id);
        this._load();
      } catch (e) {
        sap.m.MessageToast.show('Delete failed: ' + e.message);
      }
    },

    _startPolling() {
      this._stopPolling();
      const minInterval = this._alerts
        .filter(a => a.isActive && a.refreshIntervalMinutes > 0)
        .reduce((min, a) => Math.min(min, a.refreshIntervalMinutes), Infinity);
      if (!isFinite(minInterval)) return;
      this._pollTimer = setInterval(async () => {
        Api.setForceRefresh();
        try { await Api.evaluateAlerts(); } catch {}
        this._load();
        sap.ui.getCore().getEventBus().publish('spendlens', 'alertCountChanged');
      }, minInterval * 60000);
    },

    _stopPolling() {
      if (this._pollTimer) { clearInterval(this._pollTimer); this._pollTimer = null; }
    },

    async _evaluate() {
      try {
        const res = await Api.evaluateAlerts();
        const r = res?.value ?? res;
        sap.m.MessageToast.show(`Evaluated ${r?.evaluated ?? '?'} alerts — ${r?.triggered ?? 0} triggered`);
        this._load();
      } catch (e) {
        sap.m.MessageToast.show('Evaluation failed: ' + e.message);
      }
    }
  });
});
