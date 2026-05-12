// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
sap.ui.define([
  'sap/ui/core/mvc/Controller',
  'spendlens/app/lib/ApiClient',
  'spendlens/app/lib/Formatters',
  'spendlens/app/lib/DateHelper',
  'spendlens/app/lib/DataLineage',
  'spendlens/app/lib/ExportUtils',
  'spendlens/app/lib/Labels'
], function (Controller, Api, Fmt, DateHelper, Lineage, ExportUtils, Labels) {
  'use strict';

  // Maps alert metric key → tile key — derived from TILE_ALERT_META (defined below)
  // Built lazily after TILE_ALERT_META is defined; see bottom of this closure.

  // Metadata for each KPI tile's alert configuration
  const TILE_ALERT_META = {
    totalSpend:         { metric: 'totalNetAmount',          unit: 'currency', label: 'Total Spend' },
    avgPoValue:         null, // computed ratio — not directly alertable
    openPO:             { metric: 'openPOValue',             unit: 'currency', label: 'Open PO Value' },
    outstandingInvoice: { metric: 'outstandingInvoiceValue', unit: 'currency', label: 'GR/IR Exposure' },
    pendingRelease:     { metric: 'pendingReleaseValue',     unit: 'currency', label: 'Pending Release' },
    blockedPOs:         { metric: 'blockedPOValue',          unit: 'currency', label: 'Blocked POs' },
    cashDiscount:       { metric: 'cashDiscountOpportunity', unit: 'currency', label: 'Cash Discount Opportunity' },
    overduePos:         { metric: 'overduePOCount',          unit: 'count',    label: 'Overdue POs' },
    unacknowledged:     { metric: 'unacknowledgedPOCount',   unit: 'count',    label: 'Unacknowledged POs' },
    activeSuppliers:    { metric: 'activeSupplierCount',     unit: 'count',    label: 'Active Suppliers' },
    supplierConcentration: { metric: 'supplierConcentrationPct', unit: 'percent', label: 'Supplier Concentration' },
    fullyInvoiced:      { metric: 'fullyInvoicedPct',        unit: 'percent',  label: '% Spend Invoiced' },
    deliveryCompletion: { metric: 'deliveryCompletionPct',   unit: 'percent',  label: 'Delivery Completion' },
    capex:              { metric: 'capexAmount',             unit: 'currency', label: 'CapEx Spend' },
    opex:               { metric: 'opexAmount',              unit: 'currency', label: 'OpEx Spend' },
  };

  // Reverse map: metric key → tile key
  const METRIC_TO_TILE = {};
  Object.entries(TILE_ALERT_META).forEach(([tileKey, meta]) => { if (meta) METRIC_TO_TILE[meta.metric] = tileKey; });

  const CHART_PALETTE = [
    '#0064B0','#00A9E0','#7B2FA0','#E76500','#107E3E',
    '#BB0000','#2B6CB0','#D69E2E','#38A169','#805AD5'
  ];

  const TOP_DIMS = [
    { key: 'Supplier',              label: 'Supplier' },
    { key: 'Plant',                 label: 'Plant' },
    { key: 'CompanyCode',           label: 'Company Code' },
    { key: 'MaterialGroup',         label: 'Material Group' },
    { key: 'PurchasingOrganization',label: 'Purch. Org' },
    { key: 'PurchasingGroup',       label: 'Purch. Group' },
    { key: 'PurchaseOrderType',     label: 'PO Type' },
    { key: 'RequisitionerName',     label: 'Requestor' },
  ];
  const TOP_N_OPTIONS = [5, 10, 50, 100];

  const SPEND_MAP_DIMS = [
    { key: 'Supplier',              label: 'Supplier' },
    { key: 'MaterialGroup',         label: 'Material Group' },
    { key: 'CompanyCode',           label: 'Company Code' },
    { key: 'Plant',                 label: 'Plant' },
    { key: 'PurchasingOrganization',label: 'Purch. Org' },
    { key: 'PurchasingGroup',       label: 'Purch. Group' },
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
      this._dashTopDim    = 'Supplier';
      this._dashTopN      = 10;
      this._trendGrouping = 'monthly';
      this._lastTrendRows = [];
      this._lastTrendCur  = '';
      this._spendMapDim   = 'Supplier';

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

        this._render(kpiData, priorData, trendData, supplierData, alertData, p, { pFrom, pTo });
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

    _esc(s) {
      return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    },

    _renderError(msg) {
      const el = document.getElementById('sl-dashboard');
      if (!el) return;
      el.innerHTML = `<div class="sl-empty"><div class="sl-empty-icon">⚠</div><div class="sl-empty-title">Failed to load dashboard</div><div>${this._esc(msg || '')}</div></div>`;
    },

    // ── Render ────────────────────────────────────────────────────────────────

    _render(kpi, prior, trendRows, suppliers, alertItems, params, priorRange) {
      this._destroyCharts();
      const el = document.getElementById('sl-dashboard');
      if (!el) return;
      el.setAttribute('data-sl-dashboard', '');
      el.__ctrl = this;
      this._lastParams = params;
      this._alertData  = alertItems;
      this._kpiData    = kpi;

      // Build limit map: tileKey → { threshold, thresholdLower, warnAt, currency, unit }
      const rawLimitMap = {};
      (alertItems || []).forEach(a => {
        if (!a.isActive || (a.dimension && a.dimensionValue)) return;
        const tileKey = METRIC_TO_TILE[a.metric];
        if (!tileKey) return;
        const unit = TILE_ALERT_META[tileKey]?.unit || 'currency';
        const existing = rawLimitMap[tileKey];
        const thr = a.threshold != null ? Number(a.threshold) : null;
        // keep the lowest upper threshold (tightest), and any lower threshold
        if (!existing || (thr != null && (existing.threshold == null || thr < existing.threshold))) {
          rawLimitMap[tileKey] = {
            threshold:      thr,
            thresholdLower: a.thresholdLower != null ? Number(a.thresholdLower) : null,
            warnAt:         a.warnAt ?? 80,
            currency:       a.currency || '',
            unit,
          };
        }
      });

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
      const priorStat = priorRange?.pFrom ? this._getDateLabel({ dateFrom: priorRange.pFrom, dateTo: priorRange.pTo }) : '';
      const loadedAt  = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
      const filterSummary = this._getFilterSummary(params);

      const avgPoValue = kpi.totalPOCount > 0 ? kpi.totalNetAmount / kpi.totalPOCount : 0;
      const tiles = [
        { key: 'totalSpend',         label: 'Total Spend',               value: Fmt.compact(kpi.totalNetAmount, cur),              count: `${Fmt.number(kpi.totalPOCount)} POs`,            prior: prior.totalNetAmount,              cur_raw: kpi.totalNetAmount,              cls: '',                                                              nav: 'pomonitor' },
        { key: 'avgPoValue',         label: 'Avg PO Value',              value: Fmt.compact(avgPoValue, cur),                      count: 'per PO',                                         prior: prior.totalPOCount > 0 ? prior.totalNetAmount / prior.totalPOCount : 0, cur_raw: avgPoValue, cls: '',                                           nav: 'pomonitor' },
        { key: 'openPO',             label: 'Open PO Value',             value: Fmt.compact(kpi.openPOValue, cur),                 count: null,                                             prior: prior.openPOValue,                 cur_raw: kpi.openPOValue,                 cls: '',                                                              nav: 'pomonitor' },
        { key: 'outstandingInvoice', label: 'GR/IR Exposure',            value: Fmt.compact(kpi.outstandingInvoiceValue, cur),     count: 'goods received, invoice pending',                prior: prior.outstandingInvoiceValue,     cur_raw: kpi.outstandingInvoiceValue,     cls: kpi.outstandingInvoiceValue > 0 ? 'kpi-warning' : '',            nav: 'pomonitor?tab=notInvoiced' },
        { key: 'pendingRelease',     label: 'Pending Release',           value: Fmt.compact(kpi.pendingReleaseValue, cur),         count: `${Fmt.number(kpi.pendingReleaseCount)} POs`,     prior: prior.pendingReleaseValue,         cur_raw: kpi.pendingReleaseValue,         cls: kpi.pendingReleaseCount > 0 ? 'kpi-warning' : '',                nav: 'pomonitor?tab=pendingRelease' },
        { key: 'blockedPOs',         label: 'Blocked POs',               value: Fmt.compact(kpi.blockedPOValue, cur),              count: `${Fmt.number(kpi.blockedPOCount)} POs blocked`,  prior: prior.blockedPOValue,              cur_raw: kpi.blockedPOValue,              cls: kpi.blockedPOCount > 0 ? 'kpi-error' : 'kpi-success',            nav: 'pomonitor?tab=blocked' },
        { key: 'unacknowledged',     label: 'Unacknowledged POs',        value: Fmt.number(kpi.unacknowledgedPOCount),             count: 'awaiting supplier ack',                          prior: prior.unacknowledgedPOCount,       cur_raw: kpi.unacknowledgedPOCount,       cls: kpi.unacknowledgedPOCount > 0 ? 'kpi-warning' : 'kpi-success',  nav: 'pomonitor?tab=unacknowledged' },
        { key: 'cashDiscount',          label: 'Cash Discount Opportunity', value: Fmt.compact(kpi.cashDiscountOpportunity, cur),            count: 'if paid within discount window', prior: prior.cashDiscountOpportunity,        cur_raw: kpi.cashDiscountOpportunity,        cls: kpi.cashDiscountOpportunity > 0 ? 'kpi-success' : '',                                   nav: 'pomonitor' },
        { key: 'overduePos',            label: 'Overdue POs',               value: Fmt.compact(kpi.overduePOValue, cur),                     count: `${Fmt.number(kpi.overduePOCount)} POs past deadline`, prior: prior.overduePOValue, cur_raw: kpi.overduePOValue, cls: kpi.overduePOCount > 0 ? 'kpi-error' : 'kpi-success',                                     nav: 'pomonitor?tab=overdue' },
        { key: 'activeSuppliers',       label: 'Active Suppliers',          value: Fmt.number(kpi.activeSupplierCount),                      count: 'in period',                      prior: prior.activeSupplierCount,            cur_raw: kpi.activeSupplierCount,            cls: '',                                                                                     nav: 'suppliers' },
        { key: 'supplierConcentration', label: 'Supplier Concentration',    value: `${(kpi.supplierConcentrationPct || 0).toFixed(1)} %`,    count: 'top 3 suppliers',                prior: prior.supplierConcentrationPct,       cur_raw: kpi.supplierConcentrationPct,       cls: kpi.supplierConcentrationPct > 70 ? 'kpi-warning' : '',                                 nav: 'suppliers',  deltaMode: 'pp' },
        { key: 'fullyInvoiced',         label: '% Spend Invoiced',          value: `${(kpi.fullyInvoicedPct || 0).toFixed(1)} %`,           count: 'of total net spend',             prior: prior.fullyInvoicedPct,               cur_raw: kpi.fullyInvoicedPct,               cls: '',                                                                                     nav: 'pomonitor?tab=notInvoiced', deltaMode: 'pp' },
        { key: 'deliveryCompletion',    label: 'Delivery Completion',       value: `${(kpi.deliveryCompletionPct || 0).toFixed(1)} %`,       count: 'of spend delivered',             prior: prior.deliveryCompletionPct,          cur_raw: kpi.deliveryCompletionPct,          cls: kpi.deliveryCompletionPct >= 80 ? 'kpi-success' : kpi.deliveryCompletionPct < 50 ? 'kpi-warning' : '', nav: 'pomonitor', deltaMode: 'pp' },
      ];
      if ((kpi.capexAmount || 0) + (kpi.opexAmount || 0) > 0) {
        tiles.push(
          { key: 'capex', label: 'CapEx Spend',  value: Fmt.compact(kpi.capexAmount, cur),  count: 'capital expenditure', prior: prior.capexAmount, cur_raw: kpi.capexAmount,  cls: '', nav: 'analytics' },
          { key: 'opex',  label: 'OpEx Spend',   value: Fmt.compact(kpi.opexAmount,  cur),  count: 'operational expenditure', prior: prior.opexAmount,  cur_raw: kpi.opexAmount,   cls: '', nav: 'analytics' }
        );
      }

      const primaryTiles = new Set(['totalSpend', 'openPO', 'pendingRelease']);
      const sortedTiles = [
        ...tiles.filter(t => primaryTiles.has(t.key)),
        ...tiles.filter(t => !primaryTiles.has(t.key)),
      ];

      const tileHtml = sortedTiles.map(t => {
        const invertDelta = t.key === 'overduePos' || t.key === 'pendingRelease' || t.key === 'supplierConcentration';
        const delta = Fmt.deltaBadge(t.cur_raw, t.prior, invertDelta, t.deltaMode);
        const nav   = t.nav ? `onclick="window.sl_navTo('${t.nav}')" tabindex="0" role="button"` : '';
        const sizeCls = primaryTiles.has(t.key) ? 'primary' : 'secondary';

        // Limit / threshold indicator
        let limitHtml = '';
        let effectiveCls = t.cls;
        const lim = rawLimitMap[t.key];
        if (lim && t.cur_raw != null) {
          const fmtLim = v => {
            if (v == null) return '—';
            if (lim.unit === 'percent') return `${Number(v).toFixed(1)} %`;
            if (lim.unit === 'count')   return Fmt.number(v);
            return Fmt.compact(v, lim.currency);
          };
          const parts = [];
          if (lim.threshold != null && lim.threshold > 0) {
            const pct     = Math.min(150, (t.cur_raw / lim.threshold) * 100);
            const fillPct = Math.min(100, pct).toFixed(1);
            const fillCls = pct >= 100 ? 'exceeded' : pct >= lim.warnAt ? 'warn' : 'ok';
            if (!effectiveCls || effectiveCls === '') {
              effectiveCls = pct >= 100 ? 'kpi-error' : pct >= lim.warnAt ? 'kpi-warning' : '';
            }
            parts.push(`
              <div class="sl-kpi-donut" title="${pct.toFixed(0)}% of upper limit ${fmtLim(lim.threshold)}">
                <svg class="sl-kpi-donut-svg" viewBox="0 0 36 36" aria-hidden="true">
                  <circle cx="18" cy="18" r="15.9155" fill="none" class="sl-donut-track" stroke-width="3.2"/>
                  <circle cx="18" cy="18" r="15.9155" fill="none" class="sl-donut-fill sl-donut-${fillCls}" stroke-width="3.2"
                    stroke-dasharray="${fillPct} 100" transform="rotate(-90 18 18)"/>
                  <text x="18" y="20.5" text-anchor="middle" class="sl-donut-label">${Math.round(pct)}%</text>
                </svg>
                <span class="sl-kpi-limit-pct">max ${fmtLim(lim.threshold)}</span>
              </div>`);
          }
          if (lim.thresholdLower != null) {
            const belowLower = t.cur_raw < lim.thresholdLower;
            if (belowLower && (!effectiveCls || effectiveCls === '')) effectiveCls = 'kpi-error';
            parts.push(`<span class="sl-kpi-limit-pct" style="${belowLower ? 'color:var(--sl-error)' : ''}">
              ${belowLower ? '⚠ ' : ''}Min: ${fmtLim(lim.thresholdLower)}</span>`);
          }
          if (parts.length) limitHtml = parts.join('');
        }

        const alertMeta = TILE_ALERT_META[t.key];
        const hasAlert  = alertMeta && (alertItems || []).some(a => a.metric === alertMeta.metric && !a.dimension);
        const alertBtn  = alertMeta ? `<button class="sl-kpi-alert-btn${hasAlert ? ' active' : ''}"
            title="${hasAlert ? 'Edit spend limit' : 'Set spend limit'} for ${t.label}"
            onclick="event.stopPropagation();document.querySelector('[data-sl-dashboard]').__ctrl._showTileAlert('${t.key}')"
            >${hasAlert ? '🔔 Limit set' : '🔔 Alert'}</button>` : '';

        const rightCol = (limitHtml || alertBtn)
          ? `<div class="sl-kpi-tile-right">${limitHtml}${alertBtn}</div>`
          : '';

        return `
          <div class="sl-kpi-tile ${sizeCls} ${effectiveCls}" ${nav} aria-label="${t.label}: ${t.value}">
            <div class="sl-kpi-tile-body">
              <div class="sl-kpi-tile-content">
                <div class="sl-kpi-label">${t.label}</div>
                <div class="sl-kpi-value-row">
                  <div class="sl-kpi-value">${t.value || '—'}</div>
                  ${delta}
                </div>
                ${t.count ? `<div class="sl-kpi-meta"><span class="sl-kpi-count">${t.count}</span></div>` : ''}
              </div>
              ${rightCol}
            </div>
          </div>`;
      }).join('');

      const alertsStrip = this._renderAlertsStrip(alertItems);

      el.innerHTML = `
        <div class="sl-page-header">
          <div>
            <h1 class="sl-page-title">Dashboard ${Lineage.infoBtn('kpiSummary')}</h1>
            <p class="sl-page-subtitle">${stat}${filterSummary ? ` &nbsp;·&nbsp; ${filterSummary}` : ''}</p>
          </div>
          <div style="display:flex;gap:8px;align-items:flex-end;padding-bottom:2px">
            <span style="font-size:11px;color:var(--sl-text-muted)">Data loaded at ${loadedAt} &nbsp;<span title="Cache TTL: 5 min KPIs · 24 h raw data (Refresh button to clear)">ℹ</span></span>
            <button class="sl-btn sl-btn-ghost sl-btn-sm sl-export-hide" onclick="window.print()" aria-label="Print / PDF">⎙ Print</button>
            <button class="sl-btn sl-btn-ghost sl-btn-sm sl-export-hide" onclick="document.querySelector('[data-sl-dashboard]').__ctrl._exportPPTX()" aria-label="Export PPTX">↓ PPTX</button>
            <button class="sl-btn sl-btn-ghost sl-btn-sm sl-export-hide" onclick="document.querySelector('.sl-audit-card')?.scrollIntoView({behavior:'smooth',block:'start'})" aria-label="Jump to data source">ⓘ Data Source</button>
          </div>
        </div>
        ${alertsStrip}
        <div class="sl-kpi-grid">${tileHtml}</div>
        ${priorStat ? `<div class="sl-kpi-prior-label">▲▼ compared to prior period: ${priorStat}</div>` : ''}
        <div class="sl-chart-grid">
          <div class="sl-card sl-card-full">
            <div class="sl-card-header">
              <div>
                <div class="sl-card-title" id="sl-trend-card-title">${this._trendGrouping === 'quarterly' ? 'Quarterly' : 'Monthly'} Spend Trend ${Lineage.infoBtn('spendTrend')}</div>
                <div class="sl-card-subtitle">Net amount by ${this._trendGrouping === 'quarterly' ? 'quarter' : 'month'}</div>
              </div>
              <div class="sl-btn-group sl-export-hide" role="group" aria-label="Trend grouping">
                <button class="sl-btn sl-btn-ghost sl-btn-sm${this._trendGrouping !== 'quarterly' ? ' active' : ''}"
                  onclick="document.querySelector('[data-sl-dashboard]').__ctrl._setTrendGrouping('monthly')">Monthly</button>
                <button class="sl-btn sl-btn-ghost sl-btn-sm${this._trendGrouping === 'quarterly' ? ' active' : ''}"
                  onclick="document.querySelector('[data-sl-dashboard]').__ctrl._setTrendGrouping('quarterly')">Quarterly</button>
              </div>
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
        </div>

        ${this._renderTopDimShell()}
        ${this._renderSpendMapShell()}
        ${Lineage.auditCard('kpiSummary')}`;


      // Keyboard activation for KPI tiles
      el.querySelectorAll('[role=button]').forEach(t => {
        t.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t.click(); } });
      });

      this._lastTrendRows = trendRows;
      this._lastTrendCur  = cur;
      setTimeout(() => {
        this._renderTrendChart(trendRows, cur);
        this._renderSupplierChart(suppliers, cur);
        this._loadTopDim();
        this._loadSpendMap();
      }, 50);
    },

    _getFilterSummary(params) {
      // Build a short "Filtered by: X, Y" label from active filters
      const s = this._state();
      const af = s.getProperty('/activeFilters') || {};
      const parts = [];
      const labels = { CompanyCode: 'CC', PurchasingOrganization: 'POrg', PurchasingGroup: 'PGrp', Supplier: 'Supplier', Plant: 'Plant', MaterialGroup: 'MatGrp', PurchaseOrderType: 'PO Type', RequisitionerName: 'Requestor' };
      for (const [k, lbl] of Object.entries(labels)) {
        const vals = af[k];
        if (Array.isArray(vals) && vals.length) {
          parts.push(`${lbl}: ${vals.length === 1 ? vals[0] : vals.length + ' selected'}`);
        }
      }
      return parts.length ? `Filtered by ${parts.join(', ')}` : '';
    },

    _getDateLabel(params) {
      if (!params.dateFrom || !params.dateTo) return '';
      const f = new Date(params.dateFrom).toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' });
      const t = new Date(params.dateTo).toLocaleDateString('en-GB',   { day:'numeric', month:'short', year:'numeric' });
      return `${f} – ${t}`;
    },

    _fmtAlertValue(val, metric, currency) {
      if (val == null) return '—';
      const unit = TILE_ALERT_META[METRIC_TO_TILE[metric]]?.unit || 'currency';
      if (unit === 'percent') return `${Number(val).toFixed(1)} %`;
      if (unit === 'count')   return Fmt.number(val);
      return Fmt.compact(val, currency || '');
    },

    _renderAlertsStrip(alertItems) {
      const triggered = (alertItems || []).filter(a => a.isTriggered);
      // Warn = approaching upper threshold (warnAt% <= pct < 100%) but not yet triggered
      const warned = (alertItems || []).filter(a => {
        if (a.isTriggered) return false;
        if (a.threshold == null || a.lastActualValue == null) return false;
        const pct = (Number(a.lastActualValue) / Number(a.threshold)) * 100;
        const warnAt = a.warnAt ?? 80;
        return pct >= warnAt;
      });

      if (!triggered.length && !warned.length) return '';
      const ctrlRef = `document.querySelector('[data-sl-dashboard]').__ctrl`;

      let html = '';
      if (triggered.length) {
        const items = triggered.slice(0, 3).map(a => {
          const actual      = this._fmtAlertValue(a.lastActualValue, a.metric, a.currency);
          const upper       = a.threshold      != null ? this._fmtAlertValue(a.threshold,      a.metric, a.currency) : null;
          const lower       = a.thresholdLower != null ? this._fmtAlertValue(a.thresholdLower, a.metric, a.currency) : null;
          const aboveUpper  = a.threshold != null && Number(a.lastActualValue) > Number(a.threshold);
          const dir         = aboveUpper ? `↑ above ${upper}` : `↓ below ${lower}`;
          return `<div class="sl-alert-item" style="display:flex;align-items:center;gap:8px">
            <span>⚡ <strong>${a.label || a.metric}</strong>: ${actual} (${dir})</span>
            <a style="font-size:11px;color:var(--sl-text-muted);cursor:pointer;white-space:nowrap;flex-shrink:0"
              onclick="${ctrlRef}._dismissAlert('${a.ID}')">Dismiss</a>
          </div>`;
        }).join('');
        const more = triggered.length > 3
          ? `<div class="sl-alert-item"><a style="color:var(--sl-text-muted);cursor:pointer" onclick="window.sl_navTo('alerts')">+${triggered.length - 3} more…</a></div>`
          : '';
        html += `
        <div class="sl-alert-strip" role="alert">
          <div class="sl-alert-strip-icon">⚡</div>
          <div class="sl-alert-strip-body" style="flex:1">
            <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:4px">
              <span class="sl-alert-strip-title">${triggered.length} Limit Breach${triggered.length > 1 ? 'es' : ''}</span>
              <a style="font-size:12px;color:var(--sl-warning);cursor:pointer;text-decoration:underline"
                onclick="${ctrlRef}._evaluateAndReload()">Re-evaluate</a>
              <a style="font-size:12px;color:var(--sl-text-muted);cursor:pointer"
                onclick="window.sl_navTo('alerts')">Manage Limits →</a>
            </div>
            ${items}${more}
          </div>
        </div>`;
      }
      if (warned.length) {
        const warnItems = warned.slice(0, 2).map(a => {
          const pct = Math.round((Number(a.lastActualValue) / Number(a.threshold)) * 100);
          return `<span class="sl-alert-item" style="color:var(--sl-text-muted)">⚠ <strong>${a.label || a.metric}</strong>: ${pct}% of limit</span>`;
        }).join('');
        const warnMore = warned.length > 2 ? ` <span style="color:var(--sl-text-muted);font-size:12px">+${warned.length - 2} more</span>` : '';
        html += `
        <div class="sl-warn-strip" style="margin-bottom:8px;flex-wrap:wrap;font-size:12px">
          ${warnItems}${warnMore}
          <a style="color:var(--sl-text-muted);cursor:pointer;margin-left:auto" onclick="window.sl_navTo('alerts')">View limits →</a>
        </div>`;
      }
      return html;
    },

    _renderSupplierTable(suppliers, cur) {
      if (!suppliers || !suppliers.length) {
        return '<div class="sl-empty" style="padding:32px"><div class="sl-empty-icon">📦</div><div class="sl-empty-title">No supplier data</div></div>';
      }
      const maxSpend = Number(suppliers[0]?.netAmount || 1);
      const rows = suppliers.map((s, i) => `
        <tr class="sl-row-link" onclick="window.sl_navTo('suppliers?supplierId=${encodeURIComponent(s.supplier || '')}')" title="View ${s.supplierName || s.supplier} in Suppliers">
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

    _groupByQuarter(rows) {
      const qMap = new Map();
      for (const r of rows) {
        const q   = Math.ceil(r.month / 3);
        const key = `${r.year}-Q${q}`;
        const cur = qMap.get(key) || { year: r.year, quarter: q, label: `Q${q} ${r.year}`, netAmount: 0, poCount: 0, currency: r.currency };
        cur.netAmount += Number(r.netAmount || 0);
        cur.poCount   += Number(r.poCount   || 0);
        qMap.set(key, cur);
      }
      return [...qMap.values()].sort((a, b) => (a.year - b.year) || (a.quarter - b.quarter));
    },

    _setTrendGrouping(mode) {
      if (this._trendGrouping === mode) return;
      this._trendGrouping = mode;
      // Update card title text without a full reload
      const title = document.getElementById('sl-trend-card-title');
      if (title) {
        title.innerHTML = `${mode === 'quarterly' ? 'Quarterly' : 'Monthly'} Spend Trend ${Lineage.infoBtn('spendTrend')}`;
      }
      // Update toggle button active state
      document.querySelectorAll('[data-sl-dashboard] .sl-btn-group .sl-btn').forEach(btn => {
        const label = btn.textContent.trim().toLowerCase();
        btn.classList.toggle('active', label === mode);
      });
      // Re-render chart with the stored rows
      if (this._charts.trend) { try { this._charts.trend.destroy(); } catch {} delete this._charts.trend; }
      this._renderTrendChart(this._lastTrendRows, this._lastTrendCur);
    },

    _renderTrendChart(rows, cur) {
      const canvas = document.getElementById('sl-trend-chart');
      if (!canvas || typeof Chart === 'undefined') return;
      if (!rows || !rows.length) {
        canvas.parentElement.innerHTML = '<div class="sl-empty" style="padding:40px"><div class="sl-empty-icon">📈</div><div class="sl-empty-title">No trend data</div></div>';
        return;
      }
      const useQuarterly = this._trendGrouping === 'quarterly';
      // Sort by year+month, then optionally aggregate to quarters
      const byMonth = [...rows].sort((a, b) => (a.year * 100 + a.month) - (b.year * 100 + b.month));
      const sorted  = useQuarterly ? this._groupByQuarter(byMonth) : byMonth;
      const labels  = sorted.map(r => r.label || `${r.year}-${String(r.month || 1).padStart(2,'0')}`);
      const values  = sorted.map(r => Number(r.netAmount || 0));
      const periodLabel = useQuarterly ? 'QoQ' : 'MoM';

      // Collect global totalNetAmount limits as dashed reference lines
      // Each line is date-constrained to the alert's own evaluation period
      const _alertPeriodStart = period => {
        const now = new Date();
        const y = now.getFullYear(), m = now.getMonth();
        switch (period) {
          case 'MTD':       return new Date(y, m, 1);
          case 'QTD':       return new Date(y, Math.floor(m / 3) * 3, 1);
          case 'YTD':       return new Date(y, 0, 1);
          case 'ROLLING90D':{ const d = new Date(now); d.setDate(d.getDate() - 90); return d; }
          default:           return new Date(0); // no constraint — show across full range
        }
      };
      const limitLines = (this._alertData || [])
        .filter(a => a.isActive && a.metric === 'totalNetAmount' && (!a.dimension || !a.dimensionValue))
        .map(a => {
          const pStart = _alertPeriodStart(a.period);
          return {
            label: `${a.label || 'Limit'}: ${Fmt.compact(a.threshold, a.currency)}`,
            data: sorted.map(r => {
              // r has year and month (1-based); for quarterly rows month may be 1/4/7/10
              const rDate = new Date(r.year, (r.month || 1) - 1, 1);
              return rDate >= pStart ? Number(a.threshold) : null;
            }),
            spanGaps: false,
            type:  'line',
            borderColor: '#BB0000',
            backgroundColor: 'transparent',
            borderDash: [5, 5],
            borderWidth: 1.5,
            pointRadius: 0,
            fill: false,
            tension: 0,
            order: 0,
          };
        });

      const datasets = [
        {
          label: `Net Spend (${cur})`,
          data: values,
          borderColor: CHART_PALETTE[0],
          backgroundColor: CHART_PALETTE[0] + '18',
          fill: true,
          tension: 0.35,
          pointRadius: values.length > 18 ? 0 : 3,
          pointHoverRadius: 5,
          borderWidth: 2,
          order: 1,
        },
        ...limitLines
      ];

      this._charts.trend = new Chart(canvas, {
        type: 'line',
        data: { labels, datasets },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { display: limitLines.length > 0, position: 'top', labels: { font: { size: 11 } } },
            tooltip: {
              callbacks: {
                label: ctx => {
                  if (ctx.datasetIndex !== 0) return ` ${Fmt.compact(ctx.raw, cur)}`;
                  const prev = ctx.dataIndex > 0 ? values[ctx.dataIndex - 1] : null;
                  const delta = prev != null && prev > 0
                    ? ` (${ctx.raw >= prev ? '+' : ''}${(((ctx.raw - prev) / prev) * 100).toFixed(1)}% ${periodLabel})`
                    : '';
                  return ` ${Fmt.compact(ctx.raw, cur)}${delta}`;
                }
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
      const labels = suppliers.map(s => s.supplierName || s.supplier || '—');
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
          },
          onClick: (evt, elements) => {
            if (elements.length) {
              const sup = suppliers[elements[0].index];
              if (sup?.supplier) window.sl_navTo(`suppliers?supplierId=${encodeURIComponent(sup.supplier)}`);
            }
          },
          onHover: (evt, elements) => { evt.native.target.style.cursor = elements.length ? 'pointer' : 'default'; }
        }
      });
    },

    // ── Top-N dimension ranking ───────────────────────────────────────────────

    _renderTopDimShell() {
      const dimBtns = TOP_DIMS.map(d =>
        `<button class="sl-dim-btn${d.key === this._dashTopDim ? ' active' : ''}" data-topdim="${d.key}"
          onclick="document.getElementById('sl-dashboard').__dashCtrl._onTopDimClick('${d.key}')">${d.label}</button>`
      ).join('');
      const nBtns = TOP_N_OPTIONS.map(n =>
        `<button class="sl-dim-btn sl-dim-btn-sm${n === this._dashTopN ? ' active' : ''}" data-topn="${n}"
          onclick="document.getElementById('sl-dashboard').__dashCtrl._onTopNClick(${n})">Top ${n}</button>`
      ).join('');
      return `
        <div class="sl-card sl-card-full" style="margin-top:16px">
          <div class="sl-card-header" style="flex-wrap:wrap;gap:8px">
            <div class="sl-card-title">Spend Rankings ${Lineage.infoBtn('spendByDimension')}</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
              <div class="sl-dim-buttons" role="group" aria-label="Group by dimension" id="sl-topdim-btns">${dimBtns}</div>
              <div class="sl-dim-buttons" role="group" aria-label="Number of results" id="sl-topn-btns">${nBtns}</div>
            </div>
          </div>
          <div class="sl-card-body" style="padding:0" id="sl-top-dim-table">
            <div class="sl-empty" style="padding:24px"><div class="sl-empty-icon">⏳</div><div>Loading…</div></div>
          </div>
        </div>`;
    },

    async _loadTopDim() {
      const el = document.getElementById('sl-top-dim-table');
      if (!el) return;
      el.innerHTML = '<div class="sl-empty" style="padding:24px"><div class="sl-empty-icon">⏳</div><div>Loading…</div></div>';
      const dash = document.getElementById('sl-dashboard');
      if (dash) dash.__dashCtrl = this;
      try {
        const p = this._params();
        const res = await Api.spendByDimension({ ...p, dimension: this._dashTopDim });
        const rows = (res?.value ?? res ?? []).sort((a, b) => Number(b.netAmount) - Number(a.netAmount)).slice(0, this._dashTopN);
        const cur  = rows[0]?.currency || '';
        el.innerHTML = this._renderTopDimTable(rows, cur);
      } catch (e) {
        el.innerHTML = `<div class="sl-empty" style="padding:24px"><div class="sl-empty-icon">⚠</div><div>${this._esc(e.message)}</div></div>`;
      }
    },

    _onTopDimClick(dim) {
      this._dashTopDim = dim;
      document.querySelectorAll('[data-topdim]').forEach(b => b.classList.toggle('active', b.dataset.topdim === dim));
      this._loadTopDim();
    },

    _onTopNClick(n) {
      this._dashTopN = n;
      document.querySelectorAll('[data-topn]').forEach(b => b.classList.toggle('active', Number(b.dataset.topn) === n));
      this._loadTopDim();
    },

    _renderTopDimTable(rows, cur) {
      if (!rows || !rows.length) return '<div class="sl-empty" style="padding:32px"><div class="sl-empty-icon">📊</div><div class="sl-empty-title">No data</div></div>';
      const total  = rows.reduce((s, r) => s + Number(r.netAmount || 0), 0);
      const maxAmt = Number(rows[0]?.netAmount || 1);
      const dimLabel = TOP_DIMS.find(d => d.key === this._dashTopDim)?.label || this._dashTopDim;
      const dim = this._dashTopDim;
      const ORG_UNIT_DIMS = new Set(['CompanyCode', 'PurchasingOrganization', 'PurchasingGroup', 'Plant']);
      const esc = s => this._esc(s);
      const rowsHtml = rows.map((r, i) => {
        const share = total > 0 ? ((Number(r.netAmount) / total) * 100).toFixed(1) : '0.0';
        const bar   = Math.min(100, (Number(r.netAmount) / maxAmt) * 100).toFixed(1);
        const nav   = dim === 'Supplier'
          ? `class="sl-row-link" onclick="window.sl_navTo('suppliers?supplierId=${encodeURIComponent(r.dimensionValue || '')}')" title="View in Suppliers"`
          : `class="sl-row-link" onclick="window.sl_navTo('pomonitor?dim=${encodeURIComponent(dim)}&val=${encodeURIComponent(r.dimensionValue || '')}')" title="Filter PO Monitor by this ${esc(dimLabel)}"`;
        const cellHtml = dim === 'Supplier'
          ? esc(r.dimensionLabel || r.dimensionValue || '—')
          : ORG_UNIT_DIMS.has(dim)
            ? Labels.displayHtml(dim, r.dimensionValue)
            : esc(r.dimensionValue || '—');
        return `<tr ${nav}>
          <td style="width:36px;color:var(--sl-text-muted);font-size:12px">${i + 1}</td>
          <td><strong>${cellHtml}</strong></td>
          <td class="sl-amount">${Fmt.compact(r.netAmount, cur)}</td>
          <td style="min-width:100px">
            <div style="display:flex;align-items:center;gap:8px">
              <div class="sl-share-bar" style="flex:1" aria-label="${share}% share"><div class="sl-share-fill" style="width:${bar}%"></div></div>
              <span style="font-size:12px;color:var(--sl-text-muted);width:40px;text-align:right">${share} %</span>
            </div>
          </td>
          <td style="color:var(--sl-text-muted);font-size:13px">${Fmt.number(r.poCount)}</td>
        </tr>`;
      }).join('');
      return `
        <div class="sl-table-wrap" style="border:none;border-radius:0">
          <table class="sl-table" aria-label="Top ${this._dashTopN} by ${dimLabel}">
            <thead><tr><th>#</th><th>${dimLabel}</th><th>Net Spend</th><th>Share</th><th>POs</th></tr></thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>`;
    },

    // ── Spend Map (treemap) ───────────────────────────────────────────────────

    _renderSpendMapShell() {
      const ctrl = `document.getElementById('sl-dashboard').__ctrl`;
      const dimBtns = SPEND_MAP_DIMS.map(d =>
        `<button class="sl-btn sl-btn-ghost sl-btn-sm sl-export-hide${d.key === this._spendMapDim ? ' active' : ''}"
          data-spdim="${d.key}"
          onclick="${ctrl}._onSpendMapDimClick('${d.key}')">${d.label}</button>`
      ).join('');
      return `
        <div class="sl-card sl-spend-map-card" style="display:none">
          <div class="sl-card-header">
            <div>
              <div class="sl-card-title">Spend Map</div>
              <div class="sl-card-subtitle" id="sl-spend-map-subtitle">Where does spend go?</div>
            </div>
            <div class="sl-btn-group sl-export-hide" role="group" aria-label="Spend map dimension">${dimBtns}</div>
          </div>
          <div class="sl-card-body">
            <div class="sl-spend-map-wrap">
              <div id="sl-spend-map-loading" class="sl-empty" style="height:100%;display:flex;align-items:center;justify-content:center">
                <div><div class="sl-empty-icon">⏳</div><div>Loading…</div></div>
              </div>
              <canvas id="sl-spend-map-chart" style="display:none"></canvas>
            </div>
          </div>
        </div>`;
    },

    async _loadSpendMap() {
      const canvas  = document.getElementById('sl-spend-map-chart');
      const loading = document.getElementById('sl-spend-map-loading');
      const card    = canvas?.closest('.sl-spend-map-card');
      if (!canvas) return;

      // Remove old event listeners before re-render
      if (canvas._mmLsnr) { canvas.removeEventListener('mousemove', canvas._mmLsnr); delete canvas._mmLsnr; }
      if (canvas._mlLsnr) { canvas.removeEventListener('mouseleave', canvas._mlLsnr); delete canvas._mlLsnr; }

      canvas.style.display = 'none';
      if (loading) loading.style.display = 'flex';

      const p = this._params();
      try {
        const raw  = await Api.spendByDimension({ ...p, dimension: this._spendMapDim });
        const rows = (raw?.value ?? raw ?? []).filter(r => Number(r.netAmount) > 0);
        const cur  = rows[0]?.currency || this._kpiData?.currency || '';
        const dimLabel = SPEND_MAP_DIMS.find(d => d.key === this._spendMapDim)?.label || this._spendMapDim;
        const sub = document.getElementById('sl-spend-map-subtitle');
        if (sub) sub.textContent = `By ${dimLabel} — ${rows.length} entr${rows.length === 1 ? 'y' : 'ies'}`;
        if (card) card.style.display = '';
        if (loading) loading.style.display = 'none';
        canvas.style.display = '';
        this._renderSpendMapChart(rows, cur);
      } catch {
        if (card) card.style.display = '';
        if (loading) { loading.innerHTML = '<div class="sl-empty-icon">⚠</div><div class="sl-empty-title">Could not load spend data</div>'; }
      }
    },

    _renderSpendMapChart(rows, cur) {
      const canvas = document.getElementById('sl-spend-map-chart');
      if (!canvas) return;
      if (!rows.length) {
        canvas.style.display = 'none';
        const loading = document.getElementById('sl-spend-map-loading');
        if (loading) { loading.style.display = 'flex'; loading.innerHTML = '<div><div class="sl-empty-icon">📊</div><div class="sl-empty-title">No spend data</div></div>'; }
        return;
      }
      const W = canvas.parentElement?.clientWidth || 800;
      const H = canvas.parentElement?.clientHeight || 460;
      canvas.width  = W;
      canvas.height = H;

      const total  = rows.reduce((s, r) => s + Number(r.netAmount), 0);
      const ctx    = canvas.getContext('2d');
      const packed = this._packBubbles(rows, W, H);

      this._drawBubbles(ctx, packed, cur, total, W, H, null);

      let hovered = null;
      canvas._mmLsnr = (evt) => {
        const rect  = canvas.getBoundingClientRect();
        const mx    = (evt.clientX - rect.left) * (W / rect.width);
        const my    = (evt.clientY - rect.top)  * (H / rect.height);
        const hit   = packed.find(c => Math.hypot(mx - c.cx, my - c.cy) <= c.r + 3);
        if (hit !== hovered) {
          hovered = hit;
          this._drawBubbles(ctx, packed, cur, total, W, H, hovered);
          canvas.style.cursor = hovered ? 'pointer' : 'default';
        }
      };
      canvas._mlLsnr = () => {
        hovered = null;
        this._drawBubbles(ctx, packed, cur, total, W, H, null);
        canvas.style.cursor = 'default';
      };
      canvas.addEventListener('mousemove', canvas._mmLsnr);
      canvas.addEventListener('mouseleave', canvas._mlLsnr);
    },

    _packBubbles(rows, W, H) {
      const total = rows.reduce((s, r) => s + Number(r.netAmount), 0);
      if (!total) return [];

      // Scale radii so circles fill ~58% of canvas area
      const scale  = Math.sqrt(W * H * 0.58 / Math.PI);
      const MIN_R  = 10;
      const MAX_R  = Math.min(W, H) * 0.36;

      const circles = rows.map((r, i) => ({
        ...r,
        r:    Math.min(MAX_R, Math.max(MIN_R, Math.sqrt(Number(r.netAmount) / total) * scale)),
        rank: i,
      })).sort((a, b) => b.r - a.r);

      const placed = [];

      const overlaps = (cx, cy, r) => {
        for (const p of placed) {
          if (Math.hypot(cx - p.cx, cy - p.cy) < r + p.r - 0.5) return true;
        }
        return false;
      };

      const tangentPositions = (a, b, r) => {
        const d  = Math.hypot(b.cx - a.cx, b.cy - a.cy);
        const ra = a.r + r, rb = b.r + r;
        if (d > ra + rb + 0.1 || d < Math.abs(ra - rb) - 0.1 || d < 0.001) return [];
        const cos = (ra * ra + d * d - rb * rb) / (2 * ra * d);
        const sin = Math.sqrt(Math.max(0, 1 - cos * cos));
        const dx  = (b.cx - a.cx) / d, dy = (b.cy - a.cy) / d;
        return [
          { cx: a.cx + ra * (cos * dx - sin * dy), cy: a.cy + ra * (cos * dy + sin * dx) },
          { cx: a.cx + ra * (cos * dx + sin * dy), cy: a.cy + ra * (cos * dy - sin * dx) },
        ];
      };

      circles[0].cx = 0; circles[0].cy = 0;
      placed.push(circles[0]);
      if (circles.length > 1) {
        circles[1].cx = circles[0].r + circles[1].r; circles[1].cy = 0;
        placed.push(circles[1]);
      }

      for (let i = 2; i < circles.length; i++) {
        const c = circles[i];
        let best = null, bestD = Infinity;
        for (let a = 0; a < placed.length; a++) {
          for (let b = a + 1; b < placed.length; b++) {
            for (const pos of tangentPositions(placed[a], placed[b], c.r)) {
              if (!overlaps(pos.cx, pos.cy, c.r)) {
                const d = Math.hypot(pos.cx, pos.cy);
                if (d < bestD) { bestD = d; best = pos; }
              }
            }
          }
        }
        if (!best) {
          // Fallback: orbit the last placed circle toward origin
          const last = placed[placed.length - 1];
          const ang  = Math.atan2(-last.cy, -last.cx);
          best = { cx: last.cx + (last.r + c.r) * Math.cos(ang),
                   cy: last.cy + (last.r + c.r) * Math.sin(ang) };
        }
        c.cx = best.cx; c.cy = best.cy;
        placed.push(c);
      }

      // Scale + center cluster to fill canvas
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const c of placed) {
        minX = Math.min(minX, c.cx - c.r); maxX = Math.max(maxX, c.cx + c.r);
        minY = Math.min(minY, c.cy - c.r); maxY = Math.max(maxY, c.cy + c.r);
      }
      const pad = 18;
      const sf  = Math.min((W - pad * 2) / Math.max(maxX - minX, 1),
                           (H - pad * 2) / Math.max(maxY - minY, 1), 1.15);
      const ox  = W / 2 - ((minX + (maxX - minX) / 2) * sf);
      const oy  = H / 2 - ((minY + (maxY - minY) / 2) * sf);
      for (const c of placed) { c.cx = c.cx * sf + ox; c.cy = c.cy * sf + oy; c.r = c.r * sf; }

      return placed;
    },

    _drawBubbles(ctx, packed, cur, total, W, H, hover) {
      ctx.clearRect(0, 0, W, H);

      const hexToRGB = hex => {
        const h = hex.replace('#', '');
        return [parseInt(h.slice(0,2),16), parseInt(h.slice(2,4),16), parseInt(h.slice(4,6),16)];
      };

      const drawOne = (c, isHov) => {
        const cx = c.cx, cy = c.cy, r = isHov ? c.r * 1.06 : c.r;
        const [R, G, B] = hexToRGB(CHART_PALETTE[c.rank % CHART_PALETTE.length]);

        ctx.save();
        if (isHov) { ctx.shadowColor = `rgba(${R},${G},${B},0.55)`; ctx.shadowBlur = 22; }

        const grad = ctx.createRadialGradient(cx - r * 0.30, cy - r * 0.32, r * 0.04, cx, cy, r);
        grad.addColorStop(0,    'rgba(255,255,255,0.52)');
        grad.addColorStop(0.38, `rgba(${R},${G},${B},0.88)`);
        grad.addColorStop(1,    `rgba(${Math.max(0,R-28)},${Math.max(0,G-28)},${Math.max(0,B-28)},1)`);

        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.strokeStyle = `rgba(${R},${G},${B},0.28)`;
        ctx.lineWidth   = 1.5;
        ctx.stroke();
        ctx.restore();

        if (r >= 26) {
          ctx.save();
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          const name     = String(c.dimensionLabel || c.dimensionValue || '—');
          const maxChars = Math.max(3, Math.floor(r * 0.34));
          const short    = name.length > maxChars ? name.slice(0, maxChars - 1) + '…' : name;
          if (r >= 44) {
            ctx.font      = `600 ${Math.min(13, Math.floor(r * 0.25))}px system-ui,sans-serif`;
            ctx.fillStyle = 'rgba(255,255,255,0.96)';
            ctx.fillText(short, cx, cy - r * 0.14);
            ctx.font      = `${Math.min(11, Math.floor(r * 0.19))}px system-ui,sans-serif`;
            ctx.fillStyle = 'rgba(255,255,255,0.70)';
            ctx.fillText(Fmt.compact(Number(c.netAmount), cur), cx, cy + r * 0.22);
          } else {
            ctx.font      = `600 ${Math.min(11, Math.floor(r * 0.30))}px system-ui,sans-serif`;
            ctx.fillStyle = 'rgba(255,255,255,0.93)';
            ctx.fillText(short, cx, cy);
          }
          ctx.restore();
        }
      };

      packed.forEach(c => { if (c !== hover) drawOne(c, false); });
      if (hover) drawOne(hover, true);

      // Tooltip
      if (hover) {
        const pct   = total > 0 ? ((Number(hover.netAmount) / total) * 100).toFixed(1) : '—';
        const label = String(hover.dimensionLabel || hover.dimensionValue || '—');
        const lines = [label, Fmt.compact(Number(hover.netAmount), cur), `${Fmt.number(hover.poCount || 0)} POs · ${pct}% of spend`];
        const PAD = 12, LH = 20;
        ctx.save();
        ctx.font = '12px system-ui,sans-serif';
        const mW  = Math.max(...lines.map(l => ctx.measureText(l).width));
        const tW  = mW + PAD * 2;
        const tH  = lines.length * LH + PAD;
        let tx = hover.cx + hover.r * 1.08 + 10;
        let ty = hover.cy - tH / 2;
        if (tx + tW > W - 6) tx = hover.cx - hover.r * 1.08 - tW - 10;
        if (ty < 6)           ty = 6;
        if (ty + tH > H - 6)  ty = H - tH - 6;
        ctx.fillStyle = 'rgba(14,20,36,0.91)'; ctx.strokeStyle = 'rgba(255,255,255,0.13)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.roundRect(tx, ty, tW, tH, 6); ctx.fill(); ctx.stroke();
        lines.forEach((l, i) => {
          ctx.fillStyle    = i === 0 ? 'rgba(255,255,255,0.97)' : 'rgba(255,255,255,0.63)';
          ctx.font         = i === 0 ? '600 12px system-ui,sans-serif' : '11px system-ui,sans-serif';
          ctx.textAlign    = 'left';
          ctx.textBaseline = 'top';
          ctx.fillText(l, tx + PAD, ty + PAD * 0.6 + i * LH);
        });
        ctx.restore();
      }
    },

    _onSpendMapDimClick(dim) {
      this._spendMapDim = dim;
      document.querySelectorAll('[data-spdim]').forEach(b => b.classList.toggle('active', b.dataset.spdim === dim));
      this._loadSpendMap();
    },

    // ── Tile alert popup ──────────────────────────────────────────────────────

    _showTileAlert(tileKey) {
      const meta = TILE_ALERT_META[tileKey];
      if (!meta) return;

      const kpi         = this._kpiData || {};
      const cur         = kpi.currency || '';
      const rawValue    = kpi[meta.metric];
      const existingAlert = (this._alertData || []).find(a => a.metric === meta.metric && !a.dimension);

      const unitLabel   = meta.unit === 'percent' ? '%' : meta.unit === 'count' ? 'count' : (cur || '');
      const fmtCurrent  = rawValue != null
        ? (meta.unit === 'percent' ? `${Number(rawValue).toFixed(1)} %`
          : meta.unit === 'count'   ? Fmt.number(rawValue)
          : Fmt.compact(rawValue, cur))
        : '—';

      const upperVal = existingAlert?.threshold     != null ? Number(existingAlert.threshold)      : '';
      const lowerVal = existingAlert?.thresholdLower != null ? Number(existingAlert.thresholdLower) : '';

      // Map current date preset → closest alert period; existing alert period wins when editing
      const s = this._state();
      const datePreset = s.getProperty('/datePreset') || '';
      const PRESET_TO_PERIOD = { MTD: 'MTD', QTD: 'QTD', YTD: 'YTD', ROLLING90D: 'ROLLING90D', LASTYEAR: 'YTD' };
      const period = existingAlert?.period || PRESET_TO_PERIOD[datePreset] || 'ROLLING90D';

      const periods  = [
        ['MTD','Month to Date'], ['QTD','Quarter to Date'],
        ['YTD','Year to Date'],  ['ROLLING90D','Rolling 90 Days']
      ];
      const periodOpts = periods.map(([k, l]) =>
        `<option value="${k}"${k === period ? ' selected' : ''}>${l}</option>`).join('');

      // Build a human-readable summary of the active filters that will be captured
      const activeFilters = s.getProperty('/activeFilters') || {};
      const FILTER_LABELS = { CompanyCode: 'CC', Plant: 'Plant', PurchasingOrganization: 'POrg',
        PurchasingGroup: 'PGrp', Supplier: 'Supplier', MaterialGroup: 'MatGrp',
        PurchaseOrderType: 'Type', RequisitionerName: 'Requestor' };
      const filterParts = Object.entries(activeFilters)
        .filter(([, v]) => Array.isArray(v) && v.length)
        .map(([k, v]) => `${FILTER_LABELS[k] || k}: ${v.join(', ')}`);
      const filterScopeHtml = filterParts.length
        ? `<div style="font-size:11px;color:var(--sl-text-muted);padding:6px 8px;background:var(--sl-surface);border-radius:4px;border:1px solid var(--sl-border)">
             🔍 Scope: ${filterParts.join(' · ')}
           </div>`
        : `<div style="font-size:11px;color:var(--sl-text-muted)">Scope: Global (no active dimension filters)</div>`;

      const hasExisting = !!existingAlert;
      const ctrlRef = `document.querySelector('[data-sl-dashboard]').__ctrl`;

      document.body.insertAdjacentHTML('beforeend', `
        <div id="sl-tile-alert-backdrop"
          style="position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:1200;display:flex;align-items:center;justify-content:center"
          onclick="if(event.target===this){${ctrlRef}._closeTileAlert();}">
          <div style="background:#fff;border-radius:8px;padding:24px 24px 20px;width:380px;max-width:95vw;
                      box-shadow:0 8px 32px rgba(0,0,0,.2);position:relative"
               onclick="event.stopPropagation()">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:16px">
              <div>
                <div style="font-size:15px;font-weight:700;color:var(--sl-text)">${meta.label}</div>
                <div style="font-size:12px;color:var(--sl-text-muted);margin-top:2px">
                  Current: <strong>${fmtCurrent}</strong>
                  ${existingAlert?.isTriggered ? ' &nbsp;<span style="color:var(--sl-error);font-weight:600">⚡ Limit breached</span>' : ''}
                </div>
              </div>
              <button onclick="${ctrlRef}._closeTileAlert()"
                style="background:none;border:none;cursor:pointer;font-size:18px;color:var(--sl-text-muted);padding:0 0 0 8px;line-height:1">✕</button>
            </div>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:0 12px;margin-bottom:12px">
              <div>
                <div style="font-size:11px;font-weight:600;color:var(--sl-text-muted);text-transform:uppercase;letter-spacing:.04em;margin-bottom:4px">Alert when above</div>
                <div style="display:flex;align-items:center;gap:4px">
                  <input id="sl-ta-upper" class="sl-input" type="number" min="0" style="flex:1;height:34px"
                    placeholder="No limit" value="${upperVal}"/>
                  <span style="font-size:12px;color:var(--sl-text-muted);white-space:nowrap">${unitLabel}</span>
                </div>
              </div>
              <div>
                <div style="font-size:11px;font-weight:600;color:var(--sl-text-muted);text-transform:uppercase;letter-spacing:.04em;margin-bottom:4px">Alert when below</div>
                <div style="display:flex;align-items:center;gap:4px">
                  <input id="sl-ta-lower" class="sl-input" type="number" min="0" style="flex:1;height:34px"
                    placeholder="No limit" value="${lowerVal}"/>
                  <span style="font-size:12px;color:var(--sl-text-muted);white-space:nowrap">${unitLabel}</span>
                </div>
              </div>
            </div>

            <div style="font-size:11px;color:var(--sl-text-muted);margin:-8px 0 12px">Leave a field empty to disable that direction.</div>

            <div style="margin-bottom:12px">
              <div style="font-size:11px;font-weight:600;color:var(--sl-text-muted);text-transform:uppercase;letter-spacing:.04em;margin-bottom:4px">Evaluation period</div>
              <select id="sl-ta-period" class="sl-input" style="height:34px;width:100%">${periodOpts}</select>
            </div>

            <div style="margin-bottom:18px">
              <div style="font-size:11px;font-weight:600;color:var(--sl-text-muted);text-transform:uppercase;letter-spacing:.04em;margin-bottom:4px">Filter scope</div>
              ${filterScopeHtml}
            </div>

            <div style="display:flex;justify-content:space-between;align-items:center">
              <button class="sl-btn sl-btn-danger"
                style="font-size:12px${hasExisting ? '' : ';opacity:.4;cursor:default'}"
                ${hasExisting ? '' : 'disabled'}
                onclick="${ctrlRef}._clearTileAlert('${existingAlert?.ID || ''}')">
                Remove Limit
              </button>
              <div style="display:flex;gap:8px">
                <button class="sl-btn sl-btn-ghost" onclick="${ctrlRef}._closeTileAlert()">Cancel</button>
                <button class="sl-btn sl-btn-primary"
                  onclick="${ctrlRef}._saveTileAlert('${tileKey}','${meta.metric}','${existingAlert?.ID || ''}')">
                  Save Limit
                </button>
              </div>
            </div>
          </div>
        </div>`);

      document.getElementById('sl-ta-upper')?.focus();
    },

    _closeTileAlert() {
      document.getElementById('sl-tile-alert-backdrop')?.remove();
    },

    async _saveTileAlert(tileKey, metricKey, existingId) {
      const upperRaw = document.getElementById('sl-ta-upper')?.value?.trim();
      const lowerRaw = document.getElementById('sl-ta-lower')?.value?.trim();
      const period   = document.getElementById('sl-ta-period')?.value || 'MTD';
      const upper = upperRaw !== '' ? parseFloat(upperRaw) : null;
      const lower = lowerRaw !== '' ? parseFloat(lowerRaw) : null;
      if (upper === null && lower === null) {
        sap.m.MessageToast.show('Enter at least one limit value.');
        return;
      }
      const meta = TILE_ALERT_META[tileKey];
      const af = this._state().getProperty('/activeFilters') || {};
      const filtersJson = buildFilters(af) || null;
      const body = {
        metric:    metricKey,
        threshold: upper,
        thresholdLower: lower,
        period,
        label:     meta?.label || metricKey,
        isActive:  true,
        warnAt:    80,
        dimension: null,
        dimensionValue: null,
        filtersJson,
        currency:  meta?.unit === 'currency' ? (this._kpiData?.currency || '') : '',
      };
      try {
        if (existingId) {
          await Api.updateAlert(existingId, body);
        } else {
          await Api.createAlert(body);
        }
        this._closeTileAlert();
        // Evaluate immediately so the tile reflects the current state
        try { await Api.evaluateAlerts(); } catch {}
        sap.ui.getCore().getEventBus().publish('spendlens', 'alertCountChanged');
        this._load();
      } catch (e) {
        sap.m.MessageToast.show('Save failed: ' + e.message);
      }
    },

    async _evaluateAndReload() {
      try { await Api.evaluateAlerts(); } catch {}
      sap.ui.getCore().getEventBus().publish('spendlens', 'alertCountChanged');
      this._load();
    },

    async _dismissAlert(alertId) {
      if (!alertId) return;
      try {
        await Api.dismissAlert(alertId);
        sap.ui.getCore().getEventBus().publish('spendlens', 'alertCountChanged');
        this._load();
      } catch (e) {
        sap.m.MessageToast.show('Dismiss failed: ' + e.message);
      }
    },

    async _clearTileAlert(alertId) {
      if (!alertId || !window.confirm('Remove this alert?')) return;
      try {
        await Api.deleteAlert(alertId);
        this._closeTileAlert();
        this._load();
      } catch (e) {
        sap.m.MessageToast.show('Delete failed: ' + e.message);
      }
    },

    _destroyCharts() {
      Object.values(this._charts).forEach(c => { try { c.destroy(); } catch {} });
      this._charts = {};
    },

    async _exportPPTX() {
      const p   = this._lastParams || {};
      const btn = document.querySelector('[data-sl-dashboard] [aria-label="Export PPTX"]');
      if (btn) { btn.disabled = true; btn.textContent = '…'; }
      try {
        await ExportUtils.exportDashboard(
          `${p.dateFrom || ''} – ${p.dateTo || ''}`,
          p.filters ? 'Filtered' : ''
        );
      } catch (e) {
        sap.m.MessageToast.show('PPTX export failed: ' + e.message);
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = '↓ PPTX'; }
      }
    }
  });
});
