sap.ui.define([
  'sap/ui/core/mvc/Controller',
  'spendlens/app/lib/ApiClient',
  'spendlens/app/lib/Formatters',
  'spendlens/app/lib/DateHelper',
  'spendlens/app/lib/DataLineage'
], function (Controller, Api, Fmt, DateHelper, Lineage) {
  'use strict';

  const CHART_PALETTE = [
    '#0064B0','#00A9E0','#7B2FA0','#E76500','#107E3E',
    '#BB0000','#2B6CB0','#D69E2E','#38A169','#805AD5'
  ];

  // Build filters JSON string for API from activeFilters object
  function buildFilters(af) {
    const out = {};
    Object.entries(af || {}).forEach(([k, v]) => { if (Array.isArray(v) && v.length) out[k] = v; });
    return Object.keys(out).length ? JSON.stringify(out) : '';
  }

  return Controller.extend('spendlens.app.controller.Dashboard', {

    onInit() {
      this._charts = {};
      this._loading = false;
      this._pendingRefresh = false;

      const router = this.getOwnerComponent().getRouter();
      router.getRoute('dashboard').attachPatternMatched(this._onMatched, this);

      // Reload on filter change
      sap.ui.getCore().getEventBus().subscribe('spendlens', 'filtersChanged', this._onFiltersChanged, this);
    },

    onExit() {
      sap.ui.getCore().getEventBus().unsubscribe('spendlens', 'filtersChanged', this._onFiltersChanged, this);
      this._destroyCharts();
    },

    _onFiltersChanged() {
      if (this._loading) {
        // A load is running — queue a refresh so the latest filters are applied once it completes
        this._pendingRefresh = true;
      } else if (document.getElementById('sl-dashboard')) {
        this._load();
      }
    },

    async _onMatched() {
      await this._ensureDom();
      this._load();
    },

    _ensureDom() {
      return new Promise(resolve => {
        const check = () => {
          if (document.getElementById('sl-dashboard')) { resolve(); }
          else setTimeout(check, 60);
        };
        check();
      });
    },

    _state() { return this.getOwnerComponent().getModel('state'); },

    _params() {
      const s = this._state();
      return {
        dateFrom:  s.getProperty('/dateFrom'),
        dateTo:    s.getProperty('/dateTo'),
        dateField: s.getProperty('/dateField'),
        filters:   buildFilters(s.getProperty('/activeFilters'))
      };
    },

    // ── Main load ─────────────────────────────────────────────────────────────

    async _load() {
      if (this._loading) return;
      this._loading = true;
      this._pendingRefresh = false;
      this._renderSkeleton();

      const p = this._params();
      const { dateFrom: pFrom, dateTo: pTo } = DateHelper.priorPeriod(p.dateFrom, p.dateTo);

      try {
        const [kpi, kpiPrior, trend, topSup, alerts] = await Promise.allSettled([
          Api.kpiSummary(p),
          Api.kpiSummary({ ...p, dateFrom: pFrom, dateTo: pTo }),
          Api.spendTrend(p),
          Api.topSuppliers({ ...p, top: 5 }),
          Api.getAlerts({ $filter: 'isActive eq true' })
        ]);

        const kpiData      = kpi.status      === 'fulfilled' ? (kpi.value?.value      ?? kpi.value)      : {};
        const priorData    = kpiPrior.status === 'fulfilled' ? (kpiPrior.value?.value ?? kpiPrior.value) : {};
        const trendData    = trend.status    === 'fulfilled' ? (trend.value?.value    ?? trend.value    ?? []) : [];
        const supplierData = topSup.status   === 'fulfilled' ? (topSup.value?.value   ?? topSup.value   ?? []) : [];
        const alertData    = alerts.status   === 'fulfilled' ? (alerts.value?.value   ?? []) : [];

        this._render(kpiData, priorData, trendData, supplierData, alertData, p);
      } catch (e) {
        console.error('Dashboard load error', e);
        this._renderError(e.message);
      } finally {
        this._loading = false;
        if (this._pendingRefresh) {
          this._pendingRefresh = false;
          this._load();
        }
      }
    },

    // ── Skeleton ──────────────────────────────────────────────────────────────

    _renderSkeleton() {
      const el = document.getElementById('sl-dashboard');
      if (!el) return;
      el.innerHTML = `
        <div class="sl-page-header">
          <div><h1 class="sl-page-title">Dashboard</h1></div>
        </div>
        <div class="sl-kpi-grid">
          ${Array(5).fill('<div class="sl-kpi-tile"><div class="sl-label sl-skeleton" style="width:100px;height:12px"></div><div class="sl-kpi-value sl-skeleton sl-kpi-skeleton"></div></div>').join('')}
        </div>
        <div class="sl-chart-grid">
          <div class="sl-card"><div class="sl-card-header"><span class="sl-card-title">Spend Trend</span></div><div class="sl-card-body"><div class="sl-chart-wrap"><canvas></canvas></div></div></div>
          <div class="sl-card"><div class="sl-card-header"><span class="sl-card-title">Top Suppliers</span></div><div class="sl-card-body"><div class="sl-chart-wrap"><canvas></canvas></div></div></div>
        </div>`;
    },

    _renderError(msg) {
      const el = document.getElementById('sl-dashboard');
      if (!el) return;
      el.innerHTML = `<div class="sl-empty"><div class="sl-empty-icon">⚠</div><div class="sl-empty-title">Failed to load dashboard</div><div>${msg || ''}</div></div>`;
    },

    // ── Render ────────────────────────────────────────────────────────────────

    _render(kpi, prior, trendRows, suppliers, alertItems, params) {
      this._destroyCharts();
      const el = document.getElementById('sl-dashboard');
      if (!el) return;

      // Show informative empty state when no POs found (e.g. date range outside available data)
      if (!kpi.totalPOCount && !kpi.totalNetAmount) {
        const stat = this._getDateLabel(params);
        const field = params.dateField || 'CreationDate';
        el.innerHTML = `
          <div class="sl-page-header">
            <div><h1 class="sl-page-title">Dashboard</h1><p class="sl-page-subtitle">${stat}</p></div>
          </div>
          <div class="sl-empty" style="margin:48px auto;max-width:480px;text-align:center">
            <div class="sl-empty-icon" style="font-size:2.5rem">📭</div>
            <div class="sl-empty-title" style="margin-top:12px">No purchase orders found</div>
            <div style="color:var(--sl-text-muted);font-size:0.875rem;margin-top:8px;line-height:1.5">
              No POs with <strong>${field}</strong> between
              <strong>${params.dateFrom || '—'}</strong> and <strong>${params.dateTo || '—'}</strong>.
              <br>Try selecting <strong>Last Year</strong> or <strong>This Year</strong> in the date filter.
            </div>
          </div>`;
        return;
      }

      const cur  = kpi.currency || '';
      const stat = this._getDateLabel(params);

      const avgPoValue = kpi.totalPOCount > 0 ? kpi.totalNetAmount / kpi.totalPOCount : 0;
      const tiles = [
        { key: 'totalSpend',         label: 'Total Spend',               value: Fmt.compact(kpi.totalNetAmount, cur),              count: `${Fmt.number(kpi.totalPOCount)} POs`,            prior: prior.totalNetAmount,              cur_raw: kpi.totalNetAmount,              cls: '',                                                              nav: null },
        { key: 'avgPoValue',         label: 'Avg PO Value',              value: Fmt.compact(avgPoValue, cur),                      count: null,                                             prior: prior.totalPOCount > 0 ? prior.totalNetAmount / prior.totalPOCount : 0, cur_raw: avgPoValue, cls: '',                                           nav: null },
        { key: 'openPO',             label: 'Open PO Value',             value: Fmt.compact(kpi.openPOValue, cur),                 count: null,                                             prior: prior.openPOValue,                 cur_raw: kpi.openPOValue,                 cls: '',                                                              nav: 'pomonitor' },
        { key: 'outstandingInvoice', label: 'Invoice Exposure',          value: Fmt.compact(kpi.outstandingInvoiceValue, cur),     count: 'uninvoiced goods',                               prior: prior.outstandingInvoiceValue,     cur_raw: kpi.outstandingInvoiceValue,     cls: kpi.outstandingInvoiceValue > 0 ? 'kpi-warning' : '',            nav: null },
        { key: 'pendingRelease',     label: 'Pending Release',           value: Fmt.compact(kpi.pendingReleaseValue, cur),         count: `${Fmt.number(kpi.pendingReleaseCount)} POs`,     prior: prior.pendingReleaseValue,         cur_raw: kpi.pendingReleaseValue,         cls: kpi.pendingReleaseCount > 0 ? 'kpi-warning' : '',                nav: 'pomonitor?tab=pendingRelease' },
        { key: 'unacknowledged',     label: 'Unacknowledged POs',        value: Fmt.number(kpi.unacknowledgedPOCount),             count: 'awaiting supplier ack',                          prior: prior.unacknowledgedPOCount,       cur_raw: kpi.unacknowledgedPOCount,       cls: kpi.unacknowledgedPOCount > 0 ? 'kpi-warning' : 'kpi-success',  nav: null },
        { key: 'cashDiscount',          label: 'Cash Discount Opportunity', value: Fmt.compact(kpi.cashDiscountOpportunity, cur),            count: null,                             prior: prior.cashDiscountOpportunity,        cur_raw: kpi.cashDiscountOpportunity,        cls: 'kpi-success',                                                                          nav: null },
        { key: 'overduePos',            label: 'Overdue POs',               value: Fmt.number(kpi.overduePOCount),                           count: `Value: ${Fmt.compact(kpi.overduePOValue, cur)}`, prior: prior.overduePOCount,              cur_raw: kpi.overduePOCount,              cls: kpi.overduePOCount > 0 ? 'kpi-error' : 'kpi-success',                                  nav: 'pomonitor?tab=overdue' },
        { key: 'activeSuppliers',       label: 'Active Suppliers',          value: Fmt.number(kpi.activeSupplierCount),                      count: 'in period',                      prior: prior.activeSupplierCount,            cur_raw: kpi.activeSupplierCount,            cls: '',                                                                                     nav: 'suppliers' },
        { key: 'supplierConcentration', label: 'Supplier Concentration',    value: `${(kpi.supplierConcentrationPct || 0).toFixed(1)} %`,    count: 'top 3 suppliers',                prior: prior.supplierConcentrationPct,       cur_raw: kpi.supplierConcentrationPct,       cls: kpi.supplierConcentrationPct > 70 ? 'kpi-warning' : '',                                 nav: null },
        { key: 'fullyInvoiced',         label: 'Invoiced Rate',             value: `${(kpi.fullyInvoicedPct || 0).toFixed(1)} %`,           count: 'of spend invoiced',              prior: prior.fullyInvoicedPct,               cur_raw: kpi.fullyInvoicedPct,               cls: '',                                                                                     nav: null,       deltaMode: 'pp' },
        { key: 'deliveryCompletion',    label: 'Delivery Completion',       value: `${(kpi.deliveryCompletionPct || 0).toFixed(1)} %`,       count: 'of spend delivered',             prior: prior.deliveryCompletionPct,          cur_raw: kpi.deliveryCompletionPct,          cls: kpi.deliveryCompletionPct >= 80 ? 'kpi-success' : kpi.deliveryCompletionPct < 50 ? 'kpi-warning' : '', nav: null, deltaMode: 'pp' },
      ];

      const tileHtml = tiles.map(t => {
        const invertDelta = t.key === 'overduePos' || t.key === 'pendingRelease' || t.key === 'supplierConcentration';
        const delta = Fmt.deltaBadge(t.cur_raw, t.prior, invertDelta, t.deltaMode);
        const nav   = t.nav ? `onclick="window.sl_navTo('${t.nav}')" tabindex="0" role="button"` : '';
        return `
          <div class="sl-kpi-tile ${t.cls}" ${nav} aria-label="${t.label}: ${t.value}">
            <div class="sl-kpi-label">${t.label}</div>
            <div class="sl-kpi-value">${t.value || '—'}</div>
            <div class="sl-kpi-meta">
              ${t.count ? `<span class="sl-kpi-count">${t.count}</span>` : ''}
              ${delta}
            </div>
          </div>`;
      }).join('');

      const alertsStrip = this._renderAlertsStrip(alertItems);

      el.innerHTML = `
        <div class="sl-page-header">
          <div>
            <h1 class="sl-page-title">Dashboard ${Lineage.infoBtn('kpiSummary')}</h1>
            <p class="sl-page-subtitle">${stat}</p>
          </div>
        </div>
        ${alertsStrip}
        <div class="sl-kpi-grid">${tileHtml}</div>
        <div class="sl-chart-grid">
          <div class="sl-card sl-card-full">
            <div class="sl-card-header">
              <div><div class="sl-card-title">Monthly Spend Trend ${Lineage.infoBtn('spendTrend')}</div><div class="sl-card-subtitle">Net amount by month</div></div>
            </div>
            <div class="sl-card-body"><div class="sl-chart-wrap"><canvas id="sl-trend-chart"></canvas></div></div>
          </div>
          <div class="sl-card">
            <div class="sl-card-header">
              <div><div class="sl-card-title">Top 5 Suppliers ${Lineage.infoBtn('topSuppliers')}</div><div class="sl-card-subtitle">By net spend</div></div>
            </div>
            <div class="sl-card-body"><div class="sl-chart-wrap"><canvas id="sl-supplier-chart"></canvas></div></div>
          </div>
          <div class="sl-card">
            <div class="sl-card-header">
              <div><div class="sl-card-title">Top Suppliers — Details ${Lineage.infoBtn('topSuppliers')}</div></div>
            </div>
            <div class="sl-card-body" style="padding:0">
              ${this._renderSupplierTable(suppliers, cur)}
            </div>
          </div>
        </div>`;

      // Register nav helper
      window.sl_navTo = (target) => {
        const router = this.getOwnerComponent().getRouter();
        const [route, qstr] = target.split('?');
        const query = {};
        if (qstr) qstr.split('&').forEach(p => { const [k,v] = p.split('='); query[k] = v; });
        if (route === 'pomonitor') router.navTo('pomonitor', { '?query': query });
        else router.navTo(route);
      };

      // Keyboard activation for KPI tiles
      el.querySelectorAll('[role=button]').forEach(t => {
        t.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t.click(); } });
      });

      setTimeout(() => {
        this._renderTrendChart(trendRows, cur);
        this._renderSupplierChart(suppliers, cur);
      }, 50);
    },

    _getDateLabel(params) {
      if (!params.dateFrom || !params.dateTo) return '';
      const f = new Date(params.dateFrom).toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' });
      const t = new Date(params.dateTo).toLocaleDateString('en-GB',   { day:'numeric', month:'short', year:'numeric' });
      return `${f} – ${t}`;
    },

    _renderAlertsStrip(alertItems) {
      const triggered = (alertItems || []).filter(a => a.isTriggered);
      if (!triggered.length) return '';
      const items = triggered.slice(0, 3).map(a =>
        `<div class="sl-alert-item">⚡ <strong>${a.label || a.metric}</strong>: ${Fmt.compact(a.lastEvaluated)} vs threshold ${Fmt.compact(a.threshold)}</div>`
      ).join('');
      const more = triggered.length > 3 ? `<div class="sl-alert-item" style="color:var(--sl-text-muted)">+${triggered.length - 3} more…</div>` : '';
      return `
        <div class="sl-alert-strip" role="alert">
          <div class="sl-alert-strip-icon">⚡</div>
          <div class="sl-alert-strip-body">
            <div class="sl-alert-strip-title">${triggered.length} Alert${triggered.length > 1 ? 's' : ''} Active</div>
            ${items}${more}
          </div>
        </div>`;
    },

    _renderSupplierTable(suppliers, cur) {
      if (!suppliers || !suppliers.length) {
        return '<div class="sl-empty" style="padding:32px"><div class="sl-empty-icon">📦</div><div class="sl-empty-title">No supplier data</div></div>';
      }
      const maxSpend = Number(suppliers[0]?.netAmount || 1);
      const rows = suppliers.map((s, i) => `
        <tr>
          <td>${i + 1}</td>
          <td style="max-width:160px"><div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${s.supplierName || s.supplier}">${s.supplierName || s.supplier || '—'}</div></td>
          <td class="sl-amount">${Fmt.compact(s.netAmount, cur)}</td>
          <td style="min-width:80px">
            <div class="sl-share-bar" aria-label="${Fmt.percent(s.sharePercent)} share">
              <div class="sl-share-fill" style="width:${Math.min(100, (Number(s.netAmount)/maxSpend)*100).toFixed(1)}%"></div>
            </div>
          </td>
          <td>${Fmt.percent(s.sharePercent)}</td>
          <td>${Fmt.number(s.poCount)}</td>
        </tr>`).join('');
      return `
        <div class="sl-table-wrap" style="border:none;border-radius:0">
          <table class="sl-table" aria-label="Top suppliers">
            <thead><tr><th>#</th><th>Supplier</th><th>Spend</th><th>Share</th><th>%</th><th>POs</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>`;
    },

    // ── Charts ────────────────────────────────────────────────────────────────

    _renderTrendChart(rows, cur) {
      const canvas = document.getElementById('sl-trend-chart');
      if (!canvas || typeof Chart === 'undefined') return;
      if (!rows || !rows.length) {
        canvas.parentElement.innerHTML = '<div class="sl-empty" style="padding:40px"><div class="sl-empty-icon">📈</div><div class="sl-empty-title">No trend data</div></div>';
        return;
      }
      // Sort by year+month
      const sorted = [...rows].sort((a, b) => (a.year * 100 + a.month) - (b.year * 100 + b.month));
      const labels = sorted.map(r => r.label || `${r.year}-${String(r.month).padStart(2,'0')}`);
      const values = sorted.map(r => Number(r.netAmount || 0));

      this._charts.trend = new Chart(canvas, {
        type: 'line',
        data: {
          labels,
          datasets: [{
            label: `Net Spend (${cur})`,
            data: values,
            borderColor: CHART_PALETTE[0],
            backgroundColor: CHART_PALETTE[0] + '18',
            fill: true,
            tension: 0.35,
            pointRadius: values.length > 18 ? 0 : 3,
            pointHoverRadius: 5,
            borderWidth: 2
          }]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: ctx => ` ${Fmt.compact(ctx.raw, cur)}`
              }
            }
          },
          scales: {
            x: { grid: { display: false }, ticks: { font: { size: 11 }, maxRotation: 45 } },
            y: {
              grid: { color: '#eee' },
              ticks: {
                font: { size: 11 },
                callback: v => Fmt.compact(v, cur)
              }
            }
          }
        }
      });
    },

    _renderSupplierChart(suppliers, cur) {
      const canvas = document.getElementById('sl-supplier-chart');
      if (!canvas || typeof Chart === 'undefined') return;
      if (!suppliers || !suppliers.length) {
        canvas.parentElement.innerHTML = '<div class="sl-empty" style="padding:40px"><div class="sl-empty-icon">🏭</div><div class="sl-empty-title">No supplier data</div></div>';
        return;
      }
      const labels = suppliers.map(s => s.supplierName || s.supplier || s.supplier);
      const values = suppliers.map(s => Number(s.netAmount || 0));

      this._charts.suppliers = new Chart(canvas, {
        type: 'bar',
        data: {
          labels,
          datasets: [{
            label: `Spend (${cur})`,
            data: values,
            backgroundColor: CHART_PALETTE.slice(0, suppliers.length),
            borderRadius: 4,
            borderSkipped: false
          }]
        },
        options: {
          indexAxis: 'y',
          responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: { callbacks: { label: ctx => ` ${Fmt.compact(ctx.raw, cur)}` } }
          },
          scales: {
            x: { grid: { color: '#eee' }, ticks: { font: { size: 11 }, callback: v => Fmt.compact(v, '') } },
            y: { grid: { display: false }, ticks: { font: { size: 12 } } }
          }
        }
      });
    },

    _destroyCharts() {
      Object.values(this._charts).forEach(c => { try { c.destroy(); } catch {} });
      this._charts = {};
    }
  });
});
