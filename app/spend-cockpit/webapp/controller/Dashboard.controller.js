sap.ui.define([
  'sap/ui/core/mvc/Controller',
  'sap/m/GenericTile',
  'sap/m/TileContent',
  'sap/m/NumericContent',
  'sap/m/CustomListItem',
  'sap/m/HBox',
  'sap/m/Text',
  'sap/m/ProgressIndicator',
  'sap/ui/core/library',
  'spendlens/cockpit/lib/ApiClient',
  'spendlens/cockpit/lib/Formatters',
  'spendlens/cockpit/lib/DateHelper'
], function (Controller, GenericTile, TileContent, NumericContent,
             CustomListItem, HBox, Text, ProgressIndicator, coreLib,
             Api, Fmt, DateHelper) {
  'use strict';

  const ValueColor = coreLib.ValueColor;

  const PALETTE = [
    '#0070f3','#00c6ff','#7928ca','#ff0080','#f5a623',
    '#0cce6b','#e53e3e','#3182ce','#d69e2e','#38a169'
  ];

  return Controller.extend('spendlens.cockpit.controller.Dashboard', {

    onInit() {
      this._charts     = {};
      this._drillStack = [];
      this._chartMissingShown = false;

      this.getOwnerComponent().getRouter()
        .attachRouteMatched(evt => {
          if (evt.getParameter('name') === 'dashboard') this._load();
        }, this);

      sap.ui.getCore().getEventBus()
        .subscribe('spendlens', 'filtersChanged', this._onFiltersChanged, this);
    },

    onExit() {
      sap.ui.getCore().getEventBus()
        .unsubscribe('spendlens', 'filtersChanged', this._onFiltersChanged, this);
      this._destroyCharts();
    },

    _onFiltersChanged() {
      this._drillStack = [];
      this._load();
    },

    onTrendGroupByChange() { this._loadTrend(); },
    onDimSelectChange()    { this._loadDim();   },

    // ── State helpers ────────────────────────────────────────────

    _state() { return this.getOwnerComponent().getModel('state'); },

    _params(extra) {
      const s = this._state();
      const f = Object.assign({}, s.getProperty('/filters') || {}, extra || {});
      this._drillStack.forEach(d => { f[d.dim] = d.val; });
      return {
        dateFrom:  s.getProperty('/dateFrom'),
        dateTo:    s.getProperty('/dateTo'),
        dateField: s.getProperty('/dateField'),
        filters:   JSON.stringify(f)
      };
    },

    // ── Load ─────────────────────────────────────────────────────

    async _load() {
      this._updateSubtitle();
      await Promise.all([
        this._loadKpis(),
        this._loadTrend(),
        this._loadDim(),
        this._loadSuppliers(),
        this._loadCategory(),
        this._loadType()
      ]);
    },

    _updateSubtitle() {
      const s  = this._state();
      const el = this.byId('dashSubtitle');
      if (el) el.setText(
        `${DateHelper.label(s.getProperty('/datePreset'))}  ·  ` +
        `${Fmt.date(s.getProperty('/dateFrom'))} – ${Fmt.date(s.getProperty('/dateTo'))}`
      );
    },

    // ── KPI tiles ────────────────────────────────────────────────

    async _loadKpis() {
      const box = this.byId('kpiBox');
      if (!box) return;

      let kpi = {};
      try {
        const raw = await Api.kpiSummary(this._params());
        kpi = raw?.value ?? raw ?? {};
      } catch (e) {
        sap.m.MessageToast.show('KPI load failed: ' + e.message);
      }

      box.destroyItems();
      const cur = kpi.currency || 'EUR';

      this._addTile(box, 'Total Committed',    Fmt.compact(kpi.totalNetAmount, cur),
        `${Fmt.number(kpi.totalPOCount)} POs`, 'sap-icon://money-bills', ValueColor.None);
      this._addTile(box, 'Open PO Value',      Fmt.compact(kpi.openPOValue, cur),
        '', 'sap-icon://open-folder', ValueColor.None);
      this._addTile(box, 'Pending Release',    Fmt.compact(kpi.pendingReleaseValue, cur),
        `${Fmt.number(kpi.pendingReleaseCount)} POs`, 'sap-icon://pending', ValueColor.Critical);
      this._addTile(box, 'Outstanding Inv.',   Fmt.compact(kpi.outstandingInvoiceValue, cur),
        '', 'sap-icon://document', ValueColor.Critical);
      this._addTile(box, 'Cash Discount Opp.', Fmt.compact(kpi.cashDiscountOpportunity, cur),
        'Potential saving', 'sap-icon://badge', ValueColor.Good);
      this._addTile(box, 'Overdue POs',        Fmt.number(kpi.overduePOCount),
        Fmt.compact(kpi.overduePOValue, cur), 'sap-icon://alert', ValueColor.Error);
      this._addTile(box, 'Unacknowledged',     Fmt.number(kpi.unacknowledgedPOCount),
        '', 'sap-icon://notification-2', ValueColor.Critical);
      this._addTile(box, 'Down Payment Exp.',  Fmt.compact(kpi.downPaymentExposure, cur),
        '', 'sap-icon://payment-approval', ValueColor.None);
    },

    _addTile(box, header, value, footer, icon, valueColor) {
      const tile = new GenericTile({
        header: header,
        headerImage: icon,
        frameType: 'TwoByOne',
        tileContent: [new TileContent({
          footer: footer,
          content: new NumericContent({
            value: String(value || '—'),
            valueColor: valueColor,
            withMargin: false,
            scale: ''
          })
        })]
      });
      tile.addStyleClass('sl-kpi-tile');
      box.addItem(tile);
    },

    // ── Trend chart ───────────────────────────────────────────────

    async _loadTrend() {
      const groupBy = this.byId('trendGroupBy')?.getSelectedKey() || '';
      try {
        const raw  = await Api.spendTrend({ ...this._params(), groupBy });
        const rows = raw?.value ?? raw ?? [];
        this._waitForCanvas('trendChart', () => this._drawTrend(rows, groupBy));
      } catch (e) { console.warn('Trend:', e.message); }
    },

    _drawTrend(rows, groupBy) {
      this._destroyChart('trendChart');
      if (typeof Chart === 'undefined') { this._handleChartUnavailable(); return; }
      const canvas = document.getElementById('trendChart');
      if (!canvas) return;

      let labels, datasets;
      if (groupBy && rows.some(r => r.groupByValue)) {
        const series = {};
        rows.forEach(r => {
          const k = r.groupByValue || 'Other';
          if (!series[k]) series[k] = {};
          series[k][r.label] = r.netAmount;
        });
        labels   = [...new Set(rows.map(r => r.label))];
        let i    = 0;
        datasets = Object.entries(series).map(([k, data]) => ({
          label: k, data: labels.map(l => data[l] ?? 0),
          borderColor: PALETTE[i % PALETTE.length],
          backgroundColor: PALETTE[i++ % PALETTE.length] + '22',
          borderWidth: 2, tension: 0.35, fill: true
        }));
      } else {
        labels   = rows.map(r => r.label);
        datasets = [{ label: 'Net Spend', data: rows.map(r => r.netAmount),
          borderColor: '#0070f3', backgroundColor: 'rgba(0,112,243,0.1)',
          borderWidth: 2, tension: 0.35, fill: true, pointRadius: 3 }];
      }
      this._charts['trendChart'] = new Chart(canvas, {
        type: 'line', data: { labels, datasets },
        options: { ...this._baseChartOptions(), plugins: { legend: { display: !!groupBy } } }
      });
    },

    // ── Dimension chart ───────────────────────────────────────────

    async _loadDim() {
      const dim = this.byId('dimSelect')?.getSelectedKey() || 'CompanyCode';
      try {
        const raw  = await Api.spendByDimension({ ...this._params(), dimension: dim });
        const rows = (raw?.value ?? raw ?? []).slice(0, 15);
        this._waitForCanvas('dimChart', () => this._drawDim(rows, dim));
      } catch (e) { console.warn('Dim:', e.message); }
    },

    _drawDim(rows, dim) {
      this._destroyChart('dimChart');
      if (typeof Chart === 'undefined') { this._handleChartUnavailable(); return; }
      const canvas = document.getElementById('dimChart');
      if (!canvas) return;
      this._charts['dimChart'] = new Chart(canvas, {
        type: 'bar',
        data: {
          labels:   rows.map(r => r.dimensionValue || '?'),
          datasets: [{ label: 'Net Spend', data: rows.map(r => r.netAmount),
            backgroundColor: PALETTE.map(c => c + 'cc'), borderColor: PALETTE, borderWidth: 1, borderRadius: 4 }]
        },
        options: {
          ...this._baseChartOptions(), indexAxis: 'y',
          onClick: (_e, els) => {
            if (!els.length) return;
            this._drillDown(dim, rows[els[0].index]?.dimensionValue);
          }
        }
      });
    },

    _drillDown(dim, val) {
      if (!val) return;
      this._drillStack.push({ dim, val });
      this._updateBreadcrumb();
      this._load();
    },

    _updateBreadcrumb() {
      const bc = this.byId('drillCrumb');
      if (!bc) return;
      if (!this._drillStack.length) { bc.setVisible(false); return; }
      bc.setVisible(true);
      bc.destroyLinks();
      this._drillStack.forEach((d, i) => {
        const sap_m = sap.m;
        const link  = new sap_m.Link({
          text: `${d.dim}: ${d.val}`,
          press: () => { this._drillStack = this._drillStack.slice(0, i + 1); this._updateBreadcrumb(); this._load(); }
        });
        bc.addLink(link);
      });
    },

    // ── Supplier list ─────────────────────────────────────────────

    async _loadSuppliers() {
      const list = this.byId('supplierList');
      if (!list) return;
      list.setBusy(true);
      try {
        const raw   = await Api.topSuppliers({ ...this._params(), top: 10 });
        const rows  = raw?.value ?? raw ?? [];
        const total = rows.reduce((s, r) => s + (r.netAmount || 0), 0);
        list.destroyItems();
        rows.forEach((r, i) => {
          const pct = total > 0 ? Math.round(r.netAmount / total * 100) : 0;
          const item = new CustomListItem({ type: 'Inactive' });
          const hbox = new HBox({ alignItems: 'Center', justifyContent: 'SpaceBetween' });
          hbox.addItem(new Text({ text: `${i + 1}. ${r.supplierName || r.supplier}`, width: '45%' }));
          hbox.addItem(new ProgressIndicator({ percentValue: pct, displayValue: `${pct}%`, width: '25%', class: 'sl-prog' }));
          hbox.addItem(new Text({ text: Fmt.compact(r.netAmount, r.currency), textAlign: 'End', width: '30%' }));
          item.addContent(hbox);
          item.addStyleClass('sl-supplier-item');
          list.addItem(item);
        });
      } catch (e) { console.warn('Suppliers:', e.message); }
      finally { list.setBusy(false); }
    },

    // ── Category + Type charts ────────────────────────────────────

    async _loadCategory() {
      try {
        const raw  = await Api.spendByDimension({ ...this._params(), dimension: 'MaterialGroup' });
        const rows = (raw?.value ?? raw ?? []).slice(0, 10);
        this._waitForCanvas('catChart', () => this._drawDoughnut('catChart', rows));
      } catch (e) { console.warn('Category:', e.message); }
    },

    async _loadType() {
      try {
        const raw  = await Api.spendByDimension({ ...this._params(), dimension: 'PurchaseOrderType' });
        const rows = (raw?.value ?? raw ?? []).slice(0, 10);
        this._waitForCanvas('typeChart', () => this._drawDoughnut('typeChart', rows));
      } catch (e) { console.warn('Type:', e.message); }
    },

    _drawDoughnut(id, rows) {
      this._destroyChart(id);
      if (typeof Chart === 'undefined') { this._handleChartUnavailable(); return; }
      const canvas = document.getElementById(id);
      if (!canvas) return;
      this._charts[id] = new Chart(canvas, {
        type: 'doughnut',
        data: {
          labels:   rows.map(r => r.dimensionValue || '?'),
          datasets: [{ data: rows.map(r => r.netAmount), backgroundColor: PALETTE, borderWidth: 2 }]
        },
        options: { responsive: true, maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 11 } } } } }
      });
    },

    // ── Chart utilities ───────────────────────────────────────────

    _baseChartOptions() {
      return {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: ctx => ` ${Fmt.compact(ctx.parsed?.y ?? ctx.parsed ?? 0, 'EUR')}` } }
        },
        scales: {
          x: { ticks: { font: { size: 11 }, maxRotation: 45 } },
          y: { ticks: { font: { size: 11 }, callback: v => Fmt.compact(v, 'EUR') } }
        }
      };
    },

    _waitForCanvas(id, fn) {
      let tries = 0;
      const check = () => {
        if (document.getElementById(id)) { fn(); return; }
        if (++tries < 20) setTimeout(check, 100);
      };
      check();
    },

    _destroyChart(id) {
      if (this._charts[id]) { this._charts[id].destroy(); delete this._charts[id]; }
    },

    _destroyCharts() {
      Object.keys(this._charts).forEach(id => this._destroyChart(id));
    },

    _handleChartUnavailable() {
      if (this._chartMissingShown) return;
      this._chartMissingShown = true;
      sap.m.MessageToast.show('Charts are unavailable (Chart.js not loaded). KPI/list data still works.');
    }
  });
});
