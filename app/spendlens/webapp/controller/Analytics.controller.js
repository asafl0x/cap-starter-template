// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
sap.ui.define([
  'sap/ui/core/mvc/Controller',
  'spendlens/app/lib/ApiClient',
  'spendlens/app/lib/Formatters',
  'spendlens/app/lib/DataLineage',
  'spendlens/app/lib/ExportUtils',
  'spendlens/app/lib/Labels'
], function (Controller, Api, Fmt, Lineage, ExportUtils, Labels) {
  'use strict';

  const DIMENSIONS = [
    { key: 'Supplier',              label: 'Supplier' },
    { key: 'CompanyCode',           label: 'Company Code' },
    { key: 'MaterialGroup',         label: 'Material Group' },
    { key: 'Plant',                 label: 'Plant' },
    { key: 'PurchasingGroup',       label: 'Purchasing Group' },
    { key: 'PurchasingOrganization',label: 'Purchasing Org' },
    { key: 'PurchaseOrderType',     label: 'PO Type' },
    { key: 'RequisitionerName',     label: 'Requestor' },
    { key: 'CapExOpEx',             label: 'CapEx / OpEx' }
  ];

  // Dimensions where org-unit labels from Settings should be applied
  const ORG_UNIT_DIMS = new Set(['CompanyCode', 'Plant', 'PurchasingOrganization', 'PurchasingGroup']);

  // Header-level dimensions supported by the groupBy parameter of SpendTrend
  const TREND_CAPABLE_DIMS = new Set(['Supplier', 'CompanyCode', 'PurchasingOrganization', 'PurchasingGroup', 'PurchaseOrderType']);

  // Plain-string label for chart axes (Chart.js expects strings)
  function dimLabel(dim, r) {
    if (dim === 'Supplier') return r.dimensionLabel || r.dimensionValue || '—';
    if (ORG_UNIT_DIMS.has(dim)) {
      const name = Labels.get(dim, r.dimensionValue);
      return name ? `${r.dimensionValue} – ${name}` : (r.dimensionValue || '—');
    }
    return r.dimensionValue || '—';
  }

  // HTML label for table cells — shows ID + name on two lines when a label is configured
  function dimLabelHtml(dim, r) {
    if (dim === 'Supplier') return r.dimensionLabel || r.dimensionValue || '—';
    if (ORG_UNIT_DIMS.has(dim)) return Labels.displayHtml(dim, r.dimensionValue);
    return r.dimensionValue || '—';
  }

  const CHART_PALETTE = [
    '#0064B0','#00A9E0','#7B2FA0','#E76500','#107E3E',
    '#BB0000','#2B6CB0','#D69E2E','#38A169','#805AD5',
    '#DD6B20','#319795','#E53E3E','#553C9A','#B7791F'
  ];

  function buildFilters(af) {
    const out = {};
    Object.entries(af || {}).forEach(([k, v]) => { if (Array.isArray(v) && v.length) out[k] = v; });
    return Object.keys(out).length ? JSON.stringify(out) : '';
  }

  return Controller.extend('spendlens.app.controller.Analytics', {

    onInit() {
      this._chart       = null;
      this._data        = [];
      this._trendRows   = [];
      this._limitAlerts = [];
      this._activeDim   = 'Supplier';
      this._compareEnabled = false;
      this._viewMode    = 'value';
      this._loading = false;
      this._pendingRefresh = false;

      const router = this.getOwnerComponent().getRouter();
      router.getRoute('analytics').attachPatternMatched(this._onMatched, this);
      sap.ui.getCore().getEventBus().subscribe('spendlens', 'filtersChanged', this._onFiltersChanged, this);
    },

    onExit() {
      sap.ui.getCore().getEventBus().unsubscribe('spendlens', 'filtersChanged', this._onFiltersChanged, this);
      if (this._chart) { try { this._chart.destroy(); } catch {} }
    },

    _onFiltersChanged() {
      if (this._loading) {
        this._pendingRefresh = true;
      } else if (document.getElementById('sl-analytics')) {
        this._load();
      }
    },

    async _onMatched() {
      await this._ensureDom();
      this._renderShell();
      this._loadAlerts();
      this._load();
    },

    async _loadAlerts() {
      try {
        const res = await Api.getAlerts({ $filter: 'isActive eq true' });
        this._limitAlerts = res?.value ?? res ?? [];
      } catch { this._limitAlerts = []; }
    },

    _ensureDom() {
      return new Promise(resolve => {
        const check = () => { document.getElementById('sl-analytics') ? resolve() : setTimeout(check, 60); };
        check();
      });
    },

    _state() { return this.getOwnerComponent().getModel('state'); },

    _params() {
      const s = this._state();
      return {
        dimension: this._activeDim,
        dateFrom:  s.getProperty('/dateFrom'),
        dateTo:    s.getProperty('/dateTo'),
        dateField: s.getProperty('/dateField'),
        filters:   buildFilters(s.getProperty('/activeFilters'))
      };
    },

    // ── Shell rendering (dim buttons, compare toggle, placeholders) ───────────

    _renderShell() {
      const el = document.getElementById('sl-analytics');
      if (!el) return;

      const dimButtons = DIMENSIONS.map(d =>
        `<button class="sl-dim-btn${d.key === this._activeDim ? ' active' : ''}"
          data-dim="${d.key}" aria-pressed="${d.key === this._activeDim}"
          onclick="document.querySelector('[data-sl-analytics]').__ctrl._onDimClick('${d.key}')">${d.label}</button>`
      ).join('');

      el.setAttribute('data-sl-analytics', '');
      el.__ctrl = this;

      el.innerHTML = `
        <div class="sl-page-header">
          <div><h1 class="sl-page-title">Spend Analytics</h1><p class="sl-page-subtitle" id="sl-ana-period"></p></div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <div class="sl-btn-group" role="group" aria-label="Chart view">
              <button class="sl-btn sl-btn-ghost sl-btn-sm${this._viewMode !== 'trend' ? ' active' : ''}"
                onclick="document.querySelector('[data-sl-analytics]').__ctrl._setViewMode('value')">By Value</button>
              <button class="sl-btn sl-btn-ghost sl-btn-sm${this._viewMode === 'trend' ? ' active' : ''}"
                onclick="document.querySelector('[data-sl-analytics]').__ctrl._setViewMode('trend')">Over Time</button>
            </div>
            <label class="sl-compare-toggle" id="sl-ana-compare-wrap" style="${this._viewMode === 'trend' ? 'display:none' : ''}">
              <input type="checkbox" id="sl-ana-compare" ${this._compareEnabled ? 'checked' : ''} onchange="document.querySelector('[data-sl-analytics]').__ctrl._onCompareToggle(this.checked)">
              Compare to prior period
            </label>
            <button class="sl-btn sl-btn-ghost" onclick="window.print()" aria-label="Print / PDF">⎙ Print</button>
            <button class="sl-btn sl-btn-ghost" onclick="document.querySelector('[data-sl-analytics]').__ctrl._export()" aria-label="Export CSV">⬇ Export CSV</button>
            <button class="sl-btn sl-btn-ghost" onclick="document.querySelector('[data-sl-analytics]').__ctrl._exportPPTX()" aria-label="Export PPTX">↓ PPTX</button>
            <button class="sl-btn sl-btn-ghost" onclick="document.querySelector('.sl-audit-card')?.scrollIntoView({behavior:'smooth',block:'start'})" aria-label="Jump to data source">ⓘ Data Source</button>
          </div>
        </div>

        <div class="sl-dim-buttons" role="group" aria-label="Group by dimension">
          ${dimButtons}
        </div>

        <div class="sl-chart-grid" style="margin-bottom:16px">
          <div class="sl-card sl-card-full">
            <div class="sl-card-header">
              <div class="sl-card-title" id="sl-ana-chart-title">Spend by ${this._activeDim} ${Lineage.infoBtn('spendByDimension')}</div>
            </div>
            <div class="sl-card-body"><div class="sl-chart-wrap" style="height:320px"><canvas id="sl-ana-chart"></canvas></div></div>
          </div>
        </div>

        <div class="sl-card">
          <div class="sl-card-header">
            <div class="sl-card-title">Detail Table ${Lineage.infoBtn('spendByDimension')}</div>
          </div>
          <div class="sl-card-body" style="padding:0" id="sl-ana-table"></div>
        </div>

        ${Lineage.auditCard('spendByDimension')}`;

      const s = this._state();
      const pEl = document.getElementById('sl-ana-period');
      if (pEl) pEl.textContent = `${s.getProperty('/dateFrom')} – ${s.getProperty('/dateTo')}`;
    },

    // ── Dimension + compare ───────────────────────────────────────────────────

    _onDimClick(dim) {
      this._activeDim = dim;
      document.querySelectorAll('.sl-dim-btn').forEach(b => {
        const isActive = b.dataset.dim === dim;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-pressed', String(isActive));
      });
      // Reset to value view when switching to a dim that doesn't support trend
      if (this._viewMode === 'trend' && !TREND_CAPABLE_DIMS.has(dim)) {
        this._viewMode = 'value';
        document.querySelectorAll('[data-sl-analytics] .sl-btn-group .sl-btn').forEach(btn => {
          btn.classList.toggle('active', btn.textContent.trim().toLowerCase() === 'by value');
        });
        const cw = document.getElementById('sl-ana-compare-wrap');
        if (cw) cw.style.display = '';
      }
      const title = document.getElementById('sl-ana-chart-title');
      if (title) title.textContent = `Spend by ${DIMENSIONS.find(d => d.key === dim)?.label || dim}`;
      this._load();
    },

    _onCompareToggle(enabled) {
      this._compareEnabled = enabled;
      this._load();
    },

    _setViewMode(mode) {
      if (this._viewMode === mode) return;
      // If requesting trend but dim doesn't support it, silently stay on value
      if (mode === 'trend' && !TREND_CAPABLE_DIMS.has(this._activeDim)) {
        sap.m.MessageToast.show('Over Time view is available for Supplier, Company Code, Purchasing Org, Purchasing Group, and PO Type.');
        return;
      }
      this._viewMode = mode;
      // Update toggle buttons
      document.querySelectorAll('[data-sl-analytics] .sl-btn-group .sl-btn').forEach(btn => {
        const lbl = btn.textContent.trim().toLowerCase();
        btn.classList.toggle('active', (lbl === 'by value' && mode === 'value') || (lbl === 'over time' && mode === 'trend'));
      });
      // Show/hide compare toggle (not applicable in trend mode)
      const cw = document.getElementById('sl-ana-compare-wrap');
      if (cw) cw.style.display = mode === 'trend' ? 'none' : '';
      this._load();
    },

    // ── Load data ─────────────────────────────────────────────────────────────

    async _load() {
      if (this._loading) return;
      this._loading = true;
      this._pendingRefresh = false;
      this._setTableLoading();

      const p = this._params();

      try {
        if (this._viewMode === 'trend') {
          const res  = await Api.spendTrend({ dateFrom: p.dateFrom, dateTo: p.dateTo, dateField: p.dateField, filters: p.filters, groupBy: this._activeDim });
          const rows = res?.value ?? res ?? [];
          this._trendRows = rows;
          this._renderTrendView(rows);
        } else {
          const calls = [Api.spendByDimension(p)];
          if (this._compareEnabled) {
            const s = this._state();
            const { dateFrom: pFrom, dateTo: pTo } = this._priorPeriod(s.getProperty('/dateFrom'), s.getProperty('/dateTo'));
            calls.push(Api.spendByDimension({ ...p, dateFrom: pFrom, dateTo: pTo }));
          }

          const [cur, prior] = await Promise.all(calls);
          const curRows   = cur?.value   ?? cur   ?? [];
          const priorRows = prior?.value ?? prior ?? [];

          this._data = curRows;
          this._renderChart(curRows, priorRows, p);
          this._renderTable(curRows, priorRows, p.dimension);
        }
      } catch (e) {
        console.error('Analytics load failed', e);
        this._renderTableError(e.message);
      } finally {
        this._loading = false;
        if (this._pendingRefresh) {
          this._pendingRefresh = false;
          this._load();
        }
      }
    },

    _priorPeriod(dateFrom, dateTo) {
      const from  = new Date(dateFrom), to = new Date(dateTo);
      const days  = Math.round((to - from) / 86400000);
      const pTo   = new Date(from); pTo.setDate(pTo.getDate() - 1);
      const pFrom = new Date(pTo);  pFrom.setDate(pFrom.getDate() - days);
      const fmt   = d => d.toISOString().split('T')[0];
      return { dateFrom: fmt(pFrom), dateTo: fmt(pTo) };
    },

    // ── Chart ─────────────────────────────────────────────────────────────────

    _renderChart(curRows, priorRows, params) {
      const canvas = document.getElementById('sl-ana-chart');
      if (!canvas || typeof Chart === 'undefined') return;
      if (this._chart) { try { this._chart.destroy(); } catch {} }

      const allSorted = [...curRows].sort((a, b) => Number(b.netAmount) - Number(a.netAmount));
      const sorted = allSorted.slice(0, 15);
      // Update chart title to show truncation note
      const chartTitle = document.getElementById('sl-ana-chart-title');
      if (chartTitle && allSorted.length > 15) {
        const dim = DIMENSIONS.find(d => d.key === this._activeDim)?.label || this._activeDim;
        chartTitle.innerHTML = `Spend by ${dim} ${Lineage.infoBtn('spendByDimension')} <span style="font-size:11px;color:var(--sl-text-muted);font-weight:400">· top 15 of ${allSorted.length} shown</span>`;
      }
      if (!sorted.length) {
        const p = this._params();
        canvas.parentElement.innerHTML = `<div class="sl-empty" style="padding:40px"><div class="sl-empty-icon">📊</div><div class="sl-empty-title">No data for this period</div><div style="color:var(--sl-text-muted);font-size:0.85rem;margin-top:6px">No spend data from <strong>${p.dateFrom||'—'}</strong> to <strong>${p.dateTo||'—'}</strong>.<br>Try <em>Last Year</em> or <em>This Year</em>.</div></div>`;
        return;
      }
      const cur  = sorted[0]?.currency || '';
      const labels = sorted.map(r => dimLabel(this._activeDim, r));
      const values = sorted.map(r => Number(r.netAmount || 0));

      const datasets = [{
        label: 'Current period',
        data: values,
        backgroundColor: CHART_PALETTE[0],
        borderRadius: 4,
        borderSkipped: false,
        order: 1
      }];

      if (this._compareEnabled && priorRows.length) {
        const priorMap = new Map(priorRows.map(r => [r.dimensionValue, Number(r.netAmount || 0)]));
        datasets.push({
          label: 'Prior period',
          data: sorted.map(r => priorMap.get(r.dimensionValue) || 0),
          backgroundColor: CHART_PALETTE[1] + '99',
          borderRadius: 4,
          borderSkipped: false,
          order: 2
        });
      }

      // Reference lines: active limits for the current dimension
      const seenThresholds = new Set();
      (this._limitAlerts || []).forEach(a => {
        if (a.dimension !== this._activeDim) return;
        const key = `${a.metric}:${a.threshold}`;
        if (seenThresholds.has(key)) return;
        seenThresholds.add(key);
        datasets.push({
          type: 'line',
          label: `${a.label || a.metric} limit: ${Fmt.compact(a.threshold, cur)}`,
          data: sorted.map(() => Number(a.threshold)),
          borderColor: '#BB0000',
          backgroundColor: 'transparent',
          borderDash: [5, 5],
          borderWidth: 1.5,
          pointRadius: 0,
          fill: false,
          tension: 0,
          order: 0,
        });
      });

      const showLegend = this._compareEnabled || seenThresholds.size > 0;

      this._chart = new Chart(canvas, {
        type: 'bar',
        data: { labels, datasets },
        options: {
          indexAxis: 'y',
          responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { display: showLegend, position: 'top', labels: { font: { size: 11 } } },
            tooltip: {
              callbacks: {
                label: ctx => {
                  if (ctx.datasetIndex !== 0) return ` ${Fmt.compact(ctx.raw, cur)}`;
                  const total = ctx.dataset.data.reduce((s, v) => s + (v || 0), 0);
                  const share = total > 0 ? ` (${((ctx.raw / total) * 100).toFixed(1)}%)` : '';
                  return ` ${Fmt.compact(ctx.raw, cur)}${share}`;
                }
              }
            }
          },
          scales: {
            x: { grid: { color: '#eee' }, ticks: { font: { size: 11 }, callback: v => Fmt.compact(v, '') } },
            y: { grid: { display: false }, ticks: { font: { size: 12 } } }
          },
          onClick: (evt, elements) => {
            if (elements.length && this._activeDim !== 'CapExOpEx') {
              const r = sorted[elements[0].index];
              if (r) this._drillToPO(this._activeDim, r.dimensionValue);
            }
          },
          onHover: (evt, elements) => {
            evt.native.target.style.cursor = (elements.length && this._activeDim !== 'CapExOpEx') ? 'pointer' : 'default';
          }
        }
      });
    },

    // ── Trend view (Over Time) ────────────────────────────────────────────────

    _renderTrendView(rows) {
      const canvas = document.getElementById('sl-ana-chart');
      if (this._chart) { try { this._chart.destroy(); } catch {} this._chart = null; }

      // Trend mode: table shows totals by group instead of period rows
      const tableEl = document.getElementById('sl-ana-table');
      if (tableEl) tableEl.innerHTML = '';

      if (!rows || !rows.length) {
        if (canvas) canvas.parentElement.innerHTML = '<div class="sl-empty" style="padding:40px"><div class="sl-empty-icon">📈</div><div class="sl-empty-title">No trend data for this period</div></div>';
        return;
      }

      // Build month order (sorted chronologically)
      const monthOrder = new Map();
      const sortedRows = [...rows].sort((a, b) => (a.year * 100 + a.month) - (b.year * 100 + b.month));
      sortedRows.forEach(r => { if (!monthOrder.has(r.label)) monthOrder.set(r.label, monthOrder.size); });
      const months = [...monthOrder.keys()];

      // Aggregate by groupByValue → monthly totals
      const groups = new Map();
      for (const r of sortedRows) {
        const key = r.groupByValue || '(blank)';
        const g   = groups.get(key) || { total: 0, byMonth: new Map() };
        g.total       += Number(r.netAmount || 0);
        g.byMonth.set(r.label, (g.byMonth.get(r.label) || 0) + Number(r.netAmount || 0));
        groups.set(key, g);
      }

      // Top 6 groups by total spend
      const top6 = [...groups.entries()]
        .sort(([, a], [, b]) => b.total - a.total)
        .slice(0, 6);

      const cur = rows[0]?.currency || '';
      const title = document.getElementById('sl-ana-chart-title');
      if (title) {
        const dimLabel2 = DIMENSIONS.find(d => d.key === this._activeDim)?.label || this._activeDim;
        const shown = top6.length < groups.size ? ` (top ${top6.length} of ${groups.size})` : '';
        title.innerHTML = `Spend Trend by ${dimLabel2}${shown} ${Lineage.infoBtn('spendTrend')}`;
      }

      const datasets = top6.map(([key, g], i) => {
        const name = Labels.get(this._activeDim, key);
        const label = name ? `${key} – ${name}` : key;
        return {
          label,
          data: months.map(m => g.byMonth.get(m) || 0),
          borderColor: CHART_PALETTE[i % CHART_PALETTE.length],
          backgroundColor: CHART_PALETTE[i % CHART_PALETTE.length] + '18',
          fill: false,
          tension: 0.3,
          pointRadius: months.length > 18 ? 0 : 3,
          pointHoverRadius: 5,
          borderWidth: 2,
        };
      });

      if (!canvas || typeof Chart === 'undefined') return;
      this._chart = new Chart(canvas, {
        type: 'line',
        data: { labels: months, datasets },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { display: true, position: 'top', labels: { font: { size: 11 }, boxWidth: 14 } },
            tooltip: { callbacks: { label: ctx => ` ${Fmt.compact(ctx.raw, cur)}` } }
          },
          scales: {
            x: { grid: { display: false }, ticks: { font: { size: 11 }, maxRotation: 45 } },
            y: { grid: { color: '#eee' }, ticks: { font: { size: 11 }, callback: v => Fmt.compact(v, '') } }
          }
        }
      });

      // Summary table — all groups by total spend descending
      if (tableEl) {
        const allGroups = [...groups.entries()].sort(([, a], [, b]) => b.total - a.total);
        const grandTotal = allGroups.reduce((s, [, g]) => s + g.total, 0);
        const dimLabelStr = DIMENSIONS.find(d => d.key === this._activeDim)?.label || this._activeDim;
        const rowsHtml = allGroups.map(([key, g], i) => {
          const share = grandTotal > 0 ? ((g.total / grandTotal) * 100).toFixed(1) : '0.0';
          const labelHtml = dimLabelHtml(this._activeDim, { dimensionValue: key, dimensionLabel: key });
          const navAttr = `class="sl-row-link" onclick="window.sl_navTo('pomonitor?dim=${encodeURIComponent(this._activeDim)}&val=${encodeURIComponent(key)}')" title="Filter PO Monitor"`;
          return `<tr ${navAttr}>
            <td style="width:36px;color:var(--sl-text-muted);font-size:12px">${i + 1}</td>
            <td><strong>${labelHtml}</strong></td>
            <td class="sl-amount">${Fmt.compact(g.total, cur)}</td>
            <td style="font-size:12px;color:var(--sl-text-muted)">${share} %</td>
          </tr>`;
        }).join('');
        tableEl.innerHTML = `
          <div class="sl-table-wrap" style="border:none">
            <table class="sl-table" aria-label="Trend totals by ${dimLabelStr}">
              <thead><tr><th>#</th><th>${dimLabelStr}</th><th>Total Spend</th><th>Share</th></tr></thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>`;
      }
    },

    // ── Table ─────────────────────────────────────────────────────────────────

    _setTableLoading() {
      const t = document.getElementById('sl-ana-table');
      if (t) t.innerHTML = '<div class="sl-empty" style="padding:24px"><div class="sl-empty-icon">⏳</div><div>Loading…</div></div>';
    },

    _renderTableError(msg) {
      const t = document.getElementById('sl-ana-table');
      const safe = String(msg || 'Error loading data').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      if (t) t.innerHTML = `<div class="sl-empty" style="padding:24px"><div class="sl-empty-icon">⚠</div><div>${safe}</div></div>`;
    },

    _renderTable(rows, priorRows, dimension) {
      const t = document.getElementById('sl-ana-table');
      if (!t) return;
      if (!rows || !rows.length) {
        const p = this._params();
        t.innerHTML = `<div class="sl-empty" style="padding:32px"><div class="sl-empty-icon">📊</div><div class="sl-empty-title">No data available</div><div style="color:var(--sl-text-muted);font-size:0.85rem;margin-top:6px">No POs from <strong>${p.dateFrom||'—'}</strong> to <strong>${p.dateTo||'—'}</strong>.<br>Try <em>Last Year</em> or <em>This Year</em>.</div></div>`;
        return;
      }
      const sorted = [...rows].sort((a, b) => Number(b.netAmount) - Number(a.netAmount));
      const priorMap = new Map((priorRows || []).map(r => [r.dimensionValue, r]));
      const cur = sorted[0]?.currency || '';
      const total = sorted.reduce((s, r) => s + Number(r.netAmount || 0), 0);

      const showCompare = this._compareEnabled && priorRows.length > 0;
      const compareTh = showCompare ? '<th>Prior Period</th><th>Change</th>' : '';

      const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      const rowsHtml = sorted.map(r => {
        const prior = priorMap.get(r.dimensionValue);
        const share = total > 0 ? ((Number(r.netAmount) / total) * 100).toFixed(1) : '0.0';
        const drillable = dimension !== 'CapExOpEx';
        // Use data-* attributes to avoid JS string injection when dimensionValue contains quotes
        const nav   = drillable ? `data-ana-dim="${esc(dimension)}" data-ana-val="${esc(r.dimensionValue)}"
          onclick="(function(el){document.querySelector('[data-sl-analytics]').__ctrl._drillToPO(el.dataset.anaDim,el.dataset.anaVal)})(this)"` : '';
        const compareHtml = showCompare
          ? `<td class="sl-amount">${prior ? Fmt.compact(prior.netAmount, cur) : '—'}</td><td>${Fmt.deltaBadge(r.netAmount, prior?.netAmount, false)}</td>`
          : '';
        const drillTarget = dimension === 'Supplier' ? 'Suppliers' : 'PO Monitor';
        return `
          <tr ${drillable ? `class="sl-row-link" title="Open ${drillTarget} for ${esc(r.dimensionLabel || r.dimensionValue)}"` : ''} ${nav}>
            <td><strong>${dimLabelHtml(dimension, r)}</strong></td>
            <td class="sl-amount">${Fmt.compact(r.netAmount, cur)}</td>
            <td>
              <div style="display:flex;align-items:center;gap:8px">
                <div class="sl-share-bar" style="width:80px" aria-label="${share}% share"><div class="sl-share-fill" style="width:${share}%"></div></div>
                <span style="font-size:12px;color:var(--sl-text-muted)">${share} %</span>
              </div>
            </td>
            <td>${Fmt.number(r.poCount)}</td>
            ${compareHtml}
          </tr>`;
      }).join('');

      const totalPOs = sorted.reduce((s, r) => s + (Number(r.poCount) || 0), 0);
      const ftd2 = 'padding:8px 14px;border-top:2px solid var(--sl-border);background:var(--sl-bg)';
      const footerRow = `
        <tfoot><tr>
          <td style="${ftd2};font-weight:600">${sorted.length} ${DIMENSIONS.find(d=>d.key===dimension)?.label||dimension}s</td>
          <td class="sl-amount" style="${ftd2};font-weight:600">${Fmt.compact(total, cur)}</td>
          <td style="${ftd2}"></td>
          <td style="${ftd2};font-weight:600;font-variant-numeric:tabular-nums">${Fmt.number(totalPOs)}</td>
          ${showCompare ? `<td style="${ftd2}"></td><td style="${ftd2}"></td>` : ''}
        </tr></tfoot>`;

      t.innerHTML = `
        <div class="sl-table-wrap" style="border:none;border-radius:0">
          <table class="sl-table" aria-label="Spend by ${dimension}">
            <thead><tr><th>${DIMENSIONS.find(d=>d.key===dimension)?.label||dimension}</th><th>Net Spend</th><th>Share</th><th>POs</th>${compareTh}</tr></thead>
            <tbody>${rowsHtml}</tbody>
            ${footerRow}
          </table>
        </div>`;
    },

    // ── Drilldown ─────────────────────────────────────────────────────────────

    _drillToPO(dimension, value) {
      const router = this.getOwnerComponent().getRouter();
      if (dimension === 'Supplier') {
        router.navTo('suppliers', { '?query': { supplierId: value } });
      } else {
        router.navTo('pomonitor', { '?query': { dim: dimension, val: value } });
      }
    },

    // ── Export ────────────────────────────────────────────────────────────────

    async _exportPPTX() {
      const s   = this._state();
      const btn = document.querySelector('[data-sl-analytics] [aria-label="Export PPTX"]');
      if (btn) { btn.disabled = true; btn.textContent = '…'; }
      try {
        const dimLabel = DIMENSIONS.find(d => d.key === this._activeDim)?.label || this._activeDim;
        const dim   = this._viewMode === 'trend' ? `Trend – ${dimLabel}` : dimLabel;
        const range = `${s.getProperty('/dateFrom') || ''} – ${s.getProperty('/dateTo') || ''}`;
        await ExportUtils.exportAnalytics(dim, range);
      } catch (e) {
        sap.m.MessageToast.show('PPTX export failed: ' + e.message);
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = '↓ PPTX'; }
      }
    },

    _export() {
      const escape = v => { const s = String(v ?? ''); return (s.includes(',') || s.includes('"') || s.includes('\n')) ? `"${s.replace(/"/g, '""')}"` : s; };
      const dim    = DIMENSIONS.find(d => d.key === this._activeDim)?.label || this._activeDim;

      let lines, filename;
      if (this._viewMode === 'trend') {
        const rows = this._trendRows;
        if (!rows.length) { sap.m.MessageToast.show('No trend data to export.'); return; }
        const cur = rows[0]?.currency || '';
        lines = [['Period', 'Year', 'Month', dim, 'Net Spend', `Amount (${cur || 'raw'})`, 'PO Count'].join(',')];
        for (const r of rows) {
          lines.push([
            r.label || `${r.year}-${String(r.month).padStart(2,'0')}`,
            r.year, r.month,
            r.groupByValue || '',
            Fmt.compact(r.netAmount, cur),
            Number(r.netAmount || 0).toFixed(2),
            r.poCount || 0
          ].map(escape).join(','));
        }
        filename = `ASAPIO_SpendLens_Trend_${this._activeDim}_${new Date().toISOString().split('T')[0]}.csv`;
      } else {
        const rows = [...this._data].sort((a, b) => Number(b.netAmount) - Number(a.netAmount));
        if (!rows.length) { sap.m.MessageToast.show('No data to export.'); return; }
        const cur   = rows[0]?.currency || '';
        const total = rows.reduce((s, r) => s + Number(r.netAmount || 0), 0);
        lines = [[dim, 'ID', 'Net Spend', `Amount (${cur || 'raw'})`, 'Share %', 'PO Count'].join(',')];
        for (const r of rows) {
          const share = total > 0 ? ((Number(r.netAmount) / total) * 100).toFixed(2) : '0.00';
          lines.push([
            dimLabel(this._activeDim, r),
            r.dimensionValue || '',
            Fmt.compact(r.netAmount, cur),
            Number(r.netAmount || 0).toFixed(2),
            share,
            r.poCount || 0
          ].map(escape).join(','));
        }
        filename = `ASAPIO_SpendLens_Analytics_${this._activeDim}_${new Date().toISOString().split('T')[0]}.csv`;
      }

      const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  });
});
