// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
sap.ui.define([
  'sap/ui/core/mvc/Controller',
  'spendlens/app/lib/ApiClient',
  'spendlens/app/lib/Formatters'
], function (Controller, Api, Fmt) {
  'use strict';

  const METRIC_META = {
    totalNetAmount:           { label: 'Total Spend',               unit: 'currency' },
    openPOValue:              { label: 'Open PO Value',             unit: 'currency' },
    pendingReleaseValue:      { label: 'Pending Release',           unit: 'currency' },
    pendingReleaseCount:      { label: 'Pending Release Count',     unit: 'count'    },
    outstandingInvoiceValue:  { label: 'GR/IR Exposure',            unit: 'currency' },
    overduePOCount:           { label: 'Overdue POs',               unit: 'count'    },
    overduePOValue:           { label: 'Overdue PO Value',          unit: 'currency' },
    unacknowledgedPOCount:    { label: 'Unacknowledged POs',        unit: 'count'    },
    blockedPOCount:           { label: 'Blocked PO Count',          unit: 'count'    },
    blockedPOValue:           { label: 'Blocked PO Value',          unit: 'currency' },
    cashDiscountOpportunity:  { label: 'Cash Discount Opportunity', unit: 'currency' },
    activeSupplierCount:      { label: 'Active Suppliers',          unit: 'count'    },
    supplierConcentrationPct: { label: 'Supplier Concentration',    unit: 'percent'  },
    fullyInvoicedPct:         { label: '% Spend Invoiced',          unit: 'percent'  },
    deliveryCompletionPct:    { label: 'Delivery Completion',       unit: 'percent'  },
    capexAmount:              { label: 'CapEx Spend',               unit: 'currency' },
    opexAmount:               { label: 'OpEx Spend',                unit: 'currency' },
  };

  function fmtThreshold(val, unit, currency) {
    if (val == null || val === '') return '—';
    const n = Number(val);
    if (unit === 'percent') return `${n.toFixed(1)} %`;
    if (unit === 'count')   return Fmt.number(n);
    return Fmt.compact(n, currency || '');
  }

  return Controller.extend('spendlens.app.controller.Alerts', {

    onInit() {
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

    // ── Shell ──────────────────────────────────────────────────────────────────

    _renderShell() {
      const el = document.getElementById('sl-alerts');
      if (!el) return;
      el.setAttribute('data-sl-alerts', '');
      el.__ctrl = this;

      el.innerHTML = `
        <div class="sl-page-header">
          <div>
            <h1 class="sl-page-title">Spend Limits</h1>
            <p class="sl-page-subtitle">Thresholds set on KPI tiles — click 🔔 on any tile to add or change a limit</p>
          </div>
          <div style="display:flex;gap:8px">
            <button class="sl-btn sl-btn-ghost"
              onclick="document.querySelector('[data-sl-alerts]').__ctrl._load()">↻ Refresh</button>
            <button class="sl-btn sl-btn-ghost"
              onclick="document.querySelector('[data-sl-alerts]').__ctrl._evaluate()"
              aria-label="Evaluate all limits now">⚡ Evaluate Now</button>
          </div>
        </div>
        <div id="sl-alerts-table-wrap"></div>
        <div style="margin-top:32px">
          <div class="sl-card">
            <div class="sl-card-header"><div class="sl-card-title">Breach History</div></div>
            <div class="sl-card-body" style="padding:0" id="sl-alert-history"></div>
          </div>
        </div>`;
    },

    // ── Load ──────────────────────────────────────────────────────────────────

    async _load() {
      const wrap = document.getElementById('sl-alerts-table-wrap');
      const hist = document.getElementById('sl-alert-history');
      if (wrap) wrap.innerHTML = '<div class="sl-empty"><div class="sl-empty-icon">⏳</div><div>Loading…</div></div>';

      try {
        const [alertsRes, histRes] = await Promise.allSettled([
          Api.getAlerts({ $orderby: 'isTriggered desc,label asc' }),
          Api.getAlertHistory({ $top: 30, $orderby: 'triggeredAt desc' })
        ]);
        this._alerts = alertsRes.status === 'fulfilled' ? (alertsRes.value?.value ?? []) : [];
        const history = histRes.status === 'fulfilled' ? (histRes.value?.value ?? []) : [];

        this._startPolling();
        this._renderTable(this._alerts);
        this._renderHistory(history);
      } catch (e) {
        if (wrap) wrap.innerHTML = `<div class="sl-empty"><div class="sl-empty-icon">⚠</div><div>${this._esc(e.message)}</div></div>`;
      }
    },

    // ── Table ──────────────────────────────────────────────────────────────────

    _renderTable(alerts) {
      const wrap = document.getElementById('sl-alerts-table-wrap');
      if (!wrap) return;

      if (!alerts.length) {
        wrap.innerHTML = `
          <div class="sl-empty" style="padding:48px">
            <div class="sl-empty-icon">🔕</div>
            <div class="sl-empty-title">No limits configured</div>
            <div style="color:var(--sl-text-muted);max-width:360px;line-height:1.5;margin-bottom:16px">
              Click the 🔔 icon on any KPI tile on the Dashboard to set an upper or lower threshold limit.
            </div>
            <button class="sl-btn sl-btn-primary" onclick="window.sl_navTo('dashboard')">Go to Dashboard</button>
          </div>`;
        return;
      }

      const rows = alerts.map(a => {
        const meta      = METRIC_META[a.metric] || { label: a.metric, unit: 'currency' };
        const unit      = meta.unit;
        const cur       = a.currency || '';
        const triggered = a.isTriggered;
        const badge     = triggered
          ? '<span class="sl-badge sl-badge-error">Triggered</span>'
          : (a.isActive ? '<span class="sl-badge sl-badge-success">Active</span>' : '<span class="sl-badge sl-badge-neutral">Inactive</span>');

        const upperFmt  = a.threshold      != null ? fmtThreshold(a.threshold,      unit, cur) : '<span style="color:var(--sl-text-muted)">—</span>';
        const lowerFmt  = a.thresholdLower != null ? fmtThreshold(a.thresholdLower, unit, cur) : '<span style="color:var(--sl-text-muted)">—</span>';
        const curFmt    = a.lastActualValue != null ? fmtThreshold(a.lastActualValue, unit, cur) : '<span style="color:var(--sl-text-muted)">—</span>';

        const periodMap = { MTD: 'Month-to-Date', QTD: 'Quarter-to-Date', YTD: 'Year-to-Date', ROLLING90D: 'Rolling 90d' };
        const periodLbl = periodMap[a.period] || a.period || '—';

        // Filter scope badge — parsed from filtersJson captured at save time
        let filterScopeHtml = '';
        if (a.filtersJson) {
          try {
            const fj = JSON.parse(a.filtersJson);
            const FL = { CompanyCode: 'CC', Plant: 'Plant', PurchasingOrganization: 'POrg',
              PurchasingGroup: 'PGrp', Supplier: 'Supplier', MaterialGroup: 'MatGrp',
              PurchaseOrderType: 'Type', RequisitionerName: 'Requestor' };
            const parts = Object.entries(fj)
              .filter(([, v]) => Array.isArray(v) && v.length)
              .map(([k, v]) => `${FL[k] || k}: ${v.join(', ')}`);
            if (parts.length) filterScopeHtml = `<div style="font-size:10px;color:var(--sl-text-muted);margin-top:3px">🔍 ${this._esc(parts.join(' · '))}</div>`;
          } catch {}
        }

        // Progress bar only if upper threshold set
        let progressHtml = '';
        if (a.threshold != null && a.lastActualValue != null && Number(a.threshold) > 0) {
          const pct     = Math.min(150, (Number(a.lastActualValue) / Number(a.threshold)) * 100);
          const fillPct = Math.min(100, pct).toFixed(1);
          const warnAt  = a.warnAt ?? 80;
          const fillCls = pct >= 100 ? 'sl-limit-exceeded' : pct >= warnAt ? 'sl-limit-warn' : 'sl-limit-ok';
          progressHtml  = `
            <div class="sl-kpi-limit" style="margin:4px 0 0" title="${pct.toFixed(0)}% of upper limit">
              <div class="sl-kpi-limit-bar"><div class="sl-kpi-limit-fill ${fillCls}" style="width:${fillPct}%"></div></div>
              <span class="sl-kpi-limit-pct">${pct.toFixed(0)}% of upper limit</span>
            </div>`;
        }

        const neverEvaluated = !a.lastEvaluated;
        const evalHint = neverEvaluated
          ? '<div style="font-size:11px;color:var(--sl-warning);margin-top:3px">Not yet evaluated</div>'
          : `<div style="font-size:11px;color:var(--sl-text-muted);margin-top:3px">${Fmt.date(a.lastEvaluated)}</div>`;

        const ctrl = `document.querySelector('[data-sl-alerts]').__ctrl`;
        return `
          <tr${triggered ? ' style="background:var(--sl-error-bg)"' : ''}>
            <td>
              <div style="font-weight:600;font-size:13px">${this._esc(a.label || a.metric || '—')}</div>
              <div style="font-size:11px;color:var(--sl-text-muted)">${this._esc(meta.label)}</div>
              ${filterScopeHtml}
            </td>
            <td style="font-size:12px;color:var(--sl-text-muted)">
              ${this._esc(periodLbl)}
              ${a.refreshIntervalMinutes > 0 ? `<div style="font-size:11px;margin-top:2px">↻ every ${a.refreshIntervalMinutes} min</div>` : ''}
            </td>
            <td style="font-variant-numeric:tabular-nums">
              <div style="font-size:12px;color:var(--sl-text-muted);margin-bottom:2px">Upper</div>
              ${upperFmt}
            </td>
            <td style="font-variant-numeric:tabular-nums">
              <div style="font-size:12px;color:var(--sl-text-muted);margin-bottom:2px">Lower</div>
              ${lowerFmt}
            </td>
            <td style="font-variant-numeric:tabular-nums">
              ${curFmt}
              ${progressHtml}
              ${evalHint}
            </td>
            <td>${badge}</td>
            <td>
              <div style="display:flex;gap:6px;flex-wrap:nowrap">
                <button class="sl-btn sl-btn-ghost" style="font-size:12px;padding:4px 10px"
                  data-alert-id="${this._esc(a.ID)}"
                  onclick="(function(el){document.querySelector('[data-sl-alerts]').__ctrl._showEditPopup(el.dataset.alertId)})(this)">Edit</button>
                <button class="sl-btn sl-btn-danger" style="font-size:12px;padding:4px 10px"
                  data-alert-id="${this._esc(a.ID)}"
                  onclick="(function(el){document.querySelector('[data-sl-alerts]').__ctrl._deleteAlert(el.dataset.alertId)})(this)">Delete</button>
              </div>
            </td>
          </tr>`;
      }).join('');

      wrap.innerHTML = `
        <div class="sl-table-wrap">
          <table class="sl-table" aria-label="Spend limits">
            <thead><tr>
              <th>Name / Metric</th>
              <th>Period</th>
              <th>Upper Limit</th>
              <th>Lower Limit</th>
              <th>Current Value</th>
              <th>Status</th>
              <th>Actions</th>
            </tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>`;
    },

    // ── History ────────────────────────────────────────────────────────────────

    _renderHistory(history) {
      const el = document.getElementById('sl-alert-history');
      if (!el) return;
      if (!history.length) {
        el.innerHTML = '<div class="sl-empty" style="padding:24px"><div class="sl-empty-icon">📜</div><div class="sl-empty-title">No breach history yet</div></div>';
        return;
      }
      const rows = history.map(h => {
        const alert = this._alerts.find(a => a.ID === h.alert_ID);
        const meta  = METRIC_META[alert?.metric] || { unit: 'currency' };
        const cur   = alert?.currency || h.currency || '';
        return `
          <tr>
            <td>${this._esc(alert?.label || h.alert_ID || '—')}</td>
            <td>${Fmt.date(h.triggeredAt)}</td>
            <td class="sl-amount">${fmtThreshold(h.actualValue,    meta.unit, cur)}</td>
            <td class="sl-amount">${fmtThreshold(h.thresholdValue, meta.unit, cur)}</td>
          </tr>`;
      }).join('');
      el.innerHTML = `
        <div class="sl-table-wrap" style="border:none;border-radius:0">
          <table class="sl-table" aria-label="Alert breach history">
            <thead><tr><th>Limit</th><th>Triggered At</th><th>Actual Value</th><th>Threshold</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>`;
    },

    // ── Edit popup ─────────────────────────────────────────────────────────────

    _showEditPopup(id) {
      const a = this._alerts.find(x => x.ID === id);
      if (!a) return;

      const meta     = METRIC_META[a.metric] || { label: a.metric, unit: 'currency' };
      const unitLbl  = meta.unit === 'percent' ? '%' : meta.unit === 'count' ? 'count' : (a.currency || '');
      const upperVal = a.threshold      != null ? Number(a.threshold)      : '';
      const lowerVal = a.thresholdLower != null ? Number(a.thresholdLower) : '';
      const period   = a.period || 'MTD';

      const periods = [
        ['MTD','Month to Date'], ['QTD','Quarter to Date'],
        ['YTD','Year to Date'],  ['ROLLING90D','Rolling 90 Days']
      ];
      const periodOpts = periods.map(([k, l]) =>
        `<option value="${k}"${k === period ? ' selected' : ''}>${l}</option>`).join('');

      const refreshVal = a.refreshIntervalMinutes > 0 ? a.refreshIntervalMinutes : '';
      const ctrl = `document.querySelector('[data-sl-alerts]').__ctrl`;

      document.body.insertAdjacentHTML('beforeend', `
        <div id="sl-limit-edit-backdrop"
          style="position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:1200;display:flex;align-items:center;justify-content:center"
          onclick="if(event.target===this){${ctrl}._closeEditPopup();}">
          <div style="background:#fff;border-radius:8px;padding:24px 24px 20px;width:380px;max-width:95vw;
                      box-shadow:0 8px 32px rgba(0,0,0,.2)"
               onclick="event.stopPropagation()">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:16px">
              <div>
                <div style="font-size:15px;font-weight:700;color:var(--sl-text)">${this._esc(a.label || meta.label)}</div>
                <div style="font-size:12px;color:var(--sl-text-muted);margin-top:2px">${this._esc(meta.label)}</div>
              </div>
              <button onclick="${ctrl}._closeEditPopup()"
                style="background:none;border:none;cursor:pointer;font-size:18px;color:var(--sl-text-muted);padding:0 0 0 8px;line-height:1">✕</button>
            </div>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:0 12px;margin-bottom:12px">
              <div>
                <div style="font-size:11px;font-weight:600;color:var(--sl-text-muted);text-transform:uppercase;letter-spacing:.04em;margin-bottom:4px">Alert when above</div>
                <div style="display:flex;align-items:center;gap:4px">
                  <input id="sl-le-upper" class="sl-input" type="number" min="0" style="flex:1;height:34px"
                    placeholder="No limit" value="${upperVal}"/>
                  <span style="font-size:12px;color:var(--sl-text-muted);white-space:nowrap">${this._esc(unitLbl)}</span>
                </div>
              </div>
              <div>
                <div style="font-size:11px;font-weight:600;color:var(--sl-text-muted);text-transform:uppercase;letter-spacing:.04em;margin-bottom:4px">Alert when below</div>
                <div style="display:flex;align-items:center;gap:4px">
                  <input id="sl-le-lower" class="sl-input" type="number" min="0" style="flex:1;height:34px"
                    placeholder="No limit" value="${lowerVal}"/>
                  <span style="font-size:12px;color:var(--sl-text-muted);white-space:nowrap">${this._esc(unitLbl)}</span>
                </div>
              </div>
            </div>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:0 12px;margin-bottom:18px">
              <div>
                <div style="font-size:11px;font-weight:600;color:var(--sl-text-muted);text-transform:uppercase;letter-spacing:.04em;margin-bottom:4px">Evaluation period</div>
                <select id="sl-le-period" class="sl-input" style="height:34px;width:100%">${periodOpts}</select>
              </div>
              <div>
                <div style="font-size:11px;font-weight:600;color:var(--sl-text-muted);text-transform:uppercase;letter-spacing:.04em;margin-bottom:4px">Auto-refresh (min)</div>
                <input id="sl-le-refresh" class="sl-input" type="number" min="0" step="15" style="height:34px;width:100%"
                  placeholder="0 = manual" value="${refreshVal}" title="Auto-evaluate every N minutes (0 = manual only, minimum 15)"/>
              </div>
            </div>

            <div style="display:flex;justify-content:space-between;align-items:center">
              <button class="sl-btn sl-btn-danger" style="font-size:12px"
                data-alert-id="${this._esc(a.ID)}"
                onclick="(function(el){document.querySelector('[data-sl-alerts]').__ctrl._deleteAlertFromPopup(el.dataset.alertId)})(this)">Delete Limit</button>
              <div style="display:flex;gap:8px">
                <button class="sl-btn sl-btn-ghost" onclick="${ctrl}._closeEditPopup()">Cancel</button>
                <button class="sl-btn sl-btn-primary"
                  data-alert-id="${this._esc(a.ID)}"
                  onclick="(function(el){document.querySelector('[data-sl-alerts]').__ctrl._saveEditPopup(el.dataset.alertId)})(this)">Save</button>
              </div>
            </div>
          </div>
        </div>`);

      document.getElementById('sl-le-upper')?.focus();
    },

    _closeEditPopup() {
      document.getElementById('sl-limit-edit-backdrop')?.remove();
    },

    async _saveEditPopup(id) {
      const a = this._alerts.find(x => x.ID === id);
      if (!a) return;

      const upperRaw   = document.getElementById('sl-le-upper')?.value?.trim();
      const lowerRaw   = document.getElementById('sl-le-lower')?.value?.trim();
      const refreshRaw = document.getElementById('sl-le-refresh')?.value?.trim();
      const period     = document.getElementById('sl-le-period')?.value || 'MTD';
      const upper      = upperRaw   !== '' ? parseFloat(upperRaw)   : null;
      const lower      = lowerRaw   !== '' ? parseFloat(lowerRaw)   : null;
      let   refresh    = refreshRaw !== '' ? parseInt(refreshRaw, 10) : 0;
      if (isNaN(refresh) || refresh < 0) refresh = 0;
      if (refresh > 0 && refresh < 15)   refresh = 15;

      if (upper === null && lower === null) {
        sap.m.MessageToast.show('Enter at least one limit value.');
        return;
      }

      try {
        await Api.updateAlert(id, {
          threshold:              upper,
          thresholdLower:         lower,
          period,
          isActive:               true,
          refreshIntervalMinutes: refresh,
        });
        this._closeEditPopup();
        await this._load();
        this._startPolling();
      } catch (e) {
        sap.m.MessageToast.show('Save failed: ' + e.message);
      }
    },

    async _deleteAlertFromPopup(id) {
      if (!window.confirm('Delete this limit?')) return;
      try {
        await Api.deleteAlert(id);
        this._closeEditPopup();
        this._load();
      } catch (e) {
        sap.m.MessageToast.show('Delete failed: ' + e.message);
      }
    },

    // ── CRUD helpers ──────────────────────────────────────────────────────────

    async _deleteAlert(id) {
      if (!window.confirm('Delete this limit?')) return;
      try {
        await Api.deleteAlert(id);
        this._load();
      } catch (e) {
        sap.m.MessageToast.show('Delete failed: ' + e.message);
      }
    },

    // ── Evaluate ──────────────────────────────────────────────────────────────

    async _evaluate() {
      try {
        const res = await Api.evaluateAlerts();
        const r = res?.value ?? res;
        sap.m.MessageToast.show(`Evaluated ${r?.evaluated ?? '?'} limits — ${r?.triggered ?? 0} triggered`);
        this._load();
      } catch (e) {
        sap.m.MessageToast.show('Evaluation failed: ' + e.message);
      }
    },

    // ── Auto-refresh polling ──────────────────────────────────────────────────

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

    _esc(s) {
      return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
  });
});
