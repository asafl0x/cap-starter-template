sap.ui.define([
  'sap/ui/core/mvc/Controller',
  'sap/ui/model/json/JSONModel',
  'spendlens/cockpit/lib/ApiClient',
  'spendlens/cockpit/lib/Formatters',
  'spendlens/cockpit/lib/DateHelper',
], function (Controller, JSONModel, Api, Fmt, DateHelper) {
  'use strict';

  // Chart.js accent palette
  const PALETTE = [
    '#0070f3','#00c6ff','#7928ca','#ff0080','#f5a623',
    '#0cce6b','#e53e3e','#3182ce','#d69e2e','#38a169',
  ];

  function getState(view) {
    return view.getModel('state') ?? sap.ui.getCore().byId('cockpit').getComponentInstance().getModel('state');
  }

  return Controller.extend('spendlens.cockpit.controller.Dashboard', {


    onInit() {
      this._drillStack = [];

      this.getView().setModel(new JSONModel({
        spend: '…', suppliers: '…', transactions: '…',
        poCount: '…', prCount: '…', invoiceCount: '…'
      }), 'kpi');

      this.getOwnerComponent().getRouter().attachRouteMatched(evt => {
        if (evt.getParameter('name') === 'dashboard') this._loadKpis();
      }, this);

      sap.ui.getCore().getEventBus().subscribe('spendlens', 'filtersChanged', this._loadKpis, this);
    },

    onExit() {
      sap.ui.getCore().getEventBus().unsubscribe('spendlens', 'filtersChanged', this._loadKpis, this);
    },

    onExit() {
      sap.ui.getCore().getEventBus().unsubscribe('spendlens', 'filtersChanged', this._onFiltersChanged, this);
      Object.values(this._charts).forEach(c => c?.destroy?.());
    },

    _onFiltersChanged() { this._drillStack = []; this._load(); },


    // No direct DOM wiring needed for UI5 controls
    _wireControls() {},

    _params() {
      const state = this.getOwnerComponent().getModel('state');
      return {
        dateFrom:  state.getProperty('/dateFrom'),
        dateTo:    state.getProperty('/dateTo'),
        dateField: state.getProperty('/dateField'),
        filters:   this._buildFilters(),
      };
    },

    async _loadKpis() {
      const kpiModel = this.getView().getModel('kpi');
      try {
        const raw = await Api.kpiSummary(this._params());
        const d   = raw?.value ?? raw ?? {};
        const cur = d.currency || 'EUR';
        kpiModel.setData({
          spend:        Fmt.compact(d.totalNetAmount, cur),
          suppliers:    Fmt.number(d.supplierCount ?? d.totalPOCount ?? 0),
          transactions: Fmt.number(d.totalPOCount ?? 0),
          poCount:      Fmt.number(d.totalPOCount ?? 0),
          prCount:      Fmt.number(d.pendingReleaseCount ?? 0),
          invoiceCount: Fmt.number(d.outstandingInvoiceCount ?? 0),
        });
      } catch {
        kpiModel.setData({ spend: '—', suppliers: '—', transactions: '—', poCount: '—', prCount: '—', invoiceCount: '—' });
      }
    },

    _buildFilters() {
      const state  = this.getOwnerComponent().getModel('state');
      const f      = {};
      const keys   = ['companyCode','purchasingOrg','purchasingGroup','plant','supplier','materialGroup'];
      const fields = ['CompanyCode','PurchasingOrganization','PurchasingGroup','Plant','Supplier','MaterialGroup'];
      keys.forEach((k, i) => { const v = state.getProperty(`/${k}`); if (v) f[fields[i]] = v; });
      // Add drill-down filters
      this._drillStack.forEach(d => { f[d.dimension] = d.value; });
      return JSON.stringify(f);
    },

    async _load() {
      await this._loadKpis();
    },

    _updateSubtitle() {
      // No-op: subtitle handled by KPI model binding
    },

    // Legacy DOM-based KPI card method (kept for reference, not called)

    _kpiCard(container, label, value, sub, type, icon) {
      const el = document.createElement('div');
      el.className = `sl-kpi-card ${type || ''}`;
      el.innerHTML = `
        <div class="sl-kpi-label">${label}</div>
        <div class="sl-kpi-value">${value}</div>
        <div class="sl-kpi-sub">${sub || '&nbsp;'}</div>
        <div class="sl-kpi-icon">${icon}</div>`;
      container.appendChild(el);
    },

    async _loadTrendChart() {
      const groupBy  = document.getElementById('trendGroupBy')?.value || '';
      const p        = { ...this._params(), groupBy };
      try {
        const raw  = await Api.spendTrend(p);
        const rows = raw?.value ?? raw ?? [];
        this._drawTrendChart(rows, groupBy);
      } catch (e) { console.warn('Trend chart error:', e); }
    },

    _drawTrendChart(rows, groupBy) {
      const canvas = document.getElementById('trendChart');
      if (!canvas) return;

      const datasets = [];
      if (groupBy) {
        // Multi-series: one per groupByValue
        const series = {};
        rows.forEach(r => {
          const key = r.groupByValue || 'Other';
          if (!series[key]) series[key] = {};
          series[key][r.label] = r.netAmount;
        });
        const labels = [...new Set(rows.map(r => r.label))];
        let i = 0;
        for (const [key, data] of Object.entries(series)) {
          datasets.push({
            label: key,
            data:  labels.map(l => data[l] ?? 0),
            backgroundColor: PALETTE[i % PALETTE.length] + '33',
            borderColor:     PALETTE[i % PALETTE.length],
            borderWidth: 2, tension: 0.35, fill: true,
          });
          i++;
        }
        this._renderChart('trendChart', 'line', labels, datasets);
      } else {
        const labels = rows.map(r => r.label);
        datasets.push({
          label: 'Net Spend',
          data:  rows.map(r => r.netAmount),
          backgroundColor: 'rgba(0,112,243,0.12)',
          borderColor: '#0070f3',
          borderWidth: 2, tension: 0.35, fill: true, pointRadius: 4,
        });
        this._renderChart('trendChart', 'line', labels, datasets);
      }
    },

    async _loadDimChart() {
      const dim = document.getElementById('dimSelect')?.value || 'CompanyCode';
      try {
        const raw  = await Api.spendByDimension({ ...this._params(), dimension: dim });
        const rows = (raw?.value ?? raw ?? []).slice(0, 15);
        this._drawDimChart(rows, dim);
      } catch (e) { console.warn('Dim chart error:', e); }
    },

    _drawDimChart(rows, dim) {
      const labels = rows.map(r => r.dimensionValue || '?');
      const data   = rows.map(r => r.netAmount || 0);
      const datasets = [{
        label: 'Net Spend',
        data,
        backgroundColor: PALETTE.slice(0, labels.length).map(c => c + 'cc'),
        borderColor:     PALETTE.slice(0, labels.length),
        borderWidth: 1,
        borderRadius: 4,
      }];
      const chart = this._renderChart('dimChart', 'bar', labels, datasets, {
        indexAxis: 'y',
        onClick:   (_evt, els) => {
          if (!els.length) return;
          const val = rows[els[0].index]?.dimensionValue;
          if (val) this._drillDown(dim, val);
        },
      });
    },

    _drillDown(dimension, value) {
      this._drillStack.push({ dimension, value });
      this._updateDrillBreadcrumb();
      this._load();
    },

    _updateDrillBreadcrumb() {
      const el = document.getElementById('drillBreadcrumb');
      if (!el) return;
      if (!this._drillStack.length) { el.style.display = 'none'; return; }
      el.style.display = 'flex';
      el.innerHTML = '';

      const root = document.createElement('span');
      root.className = 'sl-drilldown-item';
      root.textContent = 'All';
      root.addEventListener('click', () => { this._drillStack = []; this._updateDrillBreadcrumb(); this._load(); });
      el.appendChild(root);

      this._drillStack.forEach((d, idx) => {
        const sep = document.createElement('span'); sep.className = 'sl-drilldown-sep'; sep.textContent = '›';
        el.appendChild(sep);
        if (idx === this._drillStack.length - 1) {
          const cur = document.createElement('span'); cur.className = 'sl-drilldown-current';
          cur.textContent = `${d.dimension}: ${d.value}`;
          el.appendChild(cur);
        } else {
          const item = document.createElement('span'); item.className = 'sl-drilldown-item';
          item.textContent = `${d.dimension}: ${d.value}`;
          item.addEventListener('click', () => { this._drillStack = this._drillStack.slice(0, idx + 1); this._updateDrillBreadcrumb(); this._load(); });
          el.appendChild(item);
        }
      });
    },

    async _loadTopSuppliers() {
      const list = document.getElementById('supplierList');
      if (!list) return;
      try {
        const raw   = await Api.topSuppliers({ ...this._params(), top: 10 });
        const rows  = raw?.value ?? raw ?? [];
        const total = rows.reduce((s, r) => s + (r.netAmount || 0), 0);
        list.innerHTML = '';
        rows.forEach((r, i) => {
          const row = document.createElement('div');
          row.className = 'sl-supplier-row';
          const pct = total > 0 ? (r.netAmount / total * 100).toFixed(1) : 0;
          row.innerHTML = `
            <div class="sl-supplier-rank">${i + 1}</div>
            <div class="sl-supplier-name">${r.supplierName || r.supplier}</div>
            <div class="sl-supplier-bar-wrap">
              <div class="sl-supplier-bar-bg">
                <div class="sl-supplier-bar-fill" style="width:${pct}%"></div>
              </div>
            </div>
            <div class="sl-supplier-amount">${Fmt.compact(r.netAmount, r.currency)}</div>
            <div class="sl-supplier-pct">${pct}%</div>`;
          list.appendChild(row);
        });
        if (!rows.length) list.innerHTML = '<div class="sl-empty"><div class="sl-empty-icon">🔍</div><div class="sl-empty-text">No supplier data</div></div>';
      } catch (e) {
        if (list) list.innerHTML = `<div style="color:#e53e3e;padding:12px;font-size:13px">Error: ${e.message}</div>`;
      }
    },

    async _loadCategoryChart() {
      try {
        const raw  = await Api.spendByDimension({ ...this._params(), dimension: 'MaterialGroup' });
        const rows = (raw?.value ?? raw ?? []).slice(0, 10);
        const labels = rows.map(r => r.dimensionValue || '?');
        const data   = rows.map(r => r.netAmount || 0);
        this._renderChart('catChart', 'doughnut', labels, [{ data, backgroundColor: PALETTE, borderWidth: 2 }]);
      } catch (e) { console.warn('Category chart error:', e); }
    },

    async _loadTypeChart() {
      try {
        const raw  = await Api.spendByDimension({ ...this._params(), dimension: 'PurchaseOrderType' });
        const rows = (raw?.value ?? raw ?? []).slice(0, 10);
        const labels = rows.map(r => r.dimensionValue || '?');
        const data   = rows.map(r => r.netAmount || 0);
        this._renderChart('typeChart', 'pie', labels, [{ data, backgroundColor: PALETTE.slice(0).reverse(), borderWidth: 2 }]);
      } catch (e) { console.warn('Type chart error:', e); }
    },

    _renderChart(canvasId, type, labels, datasets, extra = {}) {
      if (this._charts[canvasId]) { this._charts[canvasId].destroy(); delete this._charts[canvasId]; }
      const canvas = document.getElementById(canvasId);
      if (!canvas) return null;
      const { onClick, ...pluginExtra } = extra;
      const chart = new Chart(canvas, {
        type,
        data: { labels, datasets },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          onClick,
          plugins: {
            legend: {
              display: type !== 'bar',
              position: 'bottom',
              labels: { boxWidth: 12, font: { size: 11 } },
            },
            tooltip: {
              callbacks: {
                label: ctx => {
                  const v = ctx.parsed?.y ?? ctx.parsed ?? 0;
                  return ` ${Fmt.compact(v, 'EUR')}`;
                },
              },
            },
          },
          scales: (type === 'line' || type === 'bar') ? {
            x: { ticks: { font: { size: 11 }, maxRotation: 45 } },
            y: {
              ticks: {
                font: { size: 11 },
                callback: v => Fmt.compact(v, 'EUR'),
              },
            },
          } : {},
          ...pluginExtra,
        },
      });
      this._charts[canvasId] = chart;
      return chart;
    },
  });
});
