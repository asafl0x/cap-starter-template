sap.ui.define([
  'sap/ui/core/mvc/Controller',
  'sap/m/GenericTile',
  'sap/m/TileContent',
  'sap/m/NumericContent',
  'sap/m/CustomListItem',
  'sap/m/HBox',
  'sap/m/Text',
  'sap/m/ProgressIndicator',
  'sap/m/StandardListItem',
  'sap/ui/core/Item',
  'sap/ui/core/library',
  'spendlens/cockpit/lib/ApiClient',
  'spendlens/cockpit/lib/Formatters'
], function (Controller, GenericTile, TileContent, NumericContent,
             CustomListItem, HBox, Text, ProgressIndicator, StandardListItem,
             CoreItem, coreLib, Api, Fmt) {
  'use strict';

  const PALETTE = [
    '#0070f3','#00c6ff','#7928ca','#ff0080','#f5a623',
    '#0cce6b','#e53e3e','#3182ce','#d69e2e','#38a169',
    '#805ad5','#dd6b20','#319795','#e53e3e','#2b6cb0'
  ];

  // Default date range: last 90 days
  function _defaultDates() {
    const to   = new Date();
    const from = new Date(to);
    from.setDate(from.getDate() - 90);
    const fmt = d => d.toISOString().split('T')[0];
    return { dateFrom: fmt(from), dateTo: fmt(to) };
  }

  return Controller.extend('spendlens.cockpit.controller.Dashboard', {

    onInit() {
      this._charts = {};
      this._filterValuesLoaded = false;

      // Initialise state model with defaults
      const state = this.getOwnerComponent().getModel('state');
      if (!state.getProperty('/dateFrom')) {
        const { dateFrom, dateTo } = _defaultDates();
        state.setData({
          dateFrom,
          dateTo,
          dateField: 'CreationDate',
          activeFilters: {
            CompanyCode: [], PurchasingOrganization: [], PurchasingGroup: [],
            Plant: [], Supplier: [], MaterialGroup: [], PurchaseOrderType: []
          },
          filterValues: {
            companyCodes: [], purchasingOrgs: [], purchasingGroups: [],
            plants: [], materialGroups: [], purchaseOrderTypes: [], suppliers: []
          }
        });
      }

      this.getOwnerComponent().getRouter()
        .attachRouteMatched(evt => {
          if (evt.getParameter('name') === 'dashboard') this._onDashboardMatched();
        }, this);
    },

    onExit() {
      this._destroyCharts();
    },

    async _onDashboardMatched() {
      // Sync DateRangePicker with state model dates on every navigation
      const state = this.getOwnerComponent().getModel('state');
      const drp   = this.byId('drpDate');
      if (drp) {
        const from = state.getProperty('/dateFrom');
        const to   = state.getProperty('/dateTo');
        if (from) drp.setDateValue(new Date(from));
        if (to)   drp.setSecondDateValue(new Date(to));
      }
      if (!this._filterValuesLoaded) {
        await this._loadFilterValues();
        this._filterValuesLoaded = true;
      }
      this._load();
    },

    // ── Filter bar handlers ────────────────────────────────────────

    _syncFilterStateFromControls() {
      const drp   = this.byId('drpDate');
      const from  = drp?.getDateValue();
      const to    = drp?.getSecondDateValue();

      if (!from || !to) {
        this.byId('dateRequiredStrip').setVisible(true);
        return false;
      }
      this.byId('dateRequiredStrip').setVisible(false);

      const fmt = d => d.toISOString().split('T')[0];
      const state = this.getOwnerComponent().getModel('state');
      state.setProperty('/dateFrom',  fmt(from));
      state.setProperty('/dateTo',    fmt(to));
      state.setProperty('/dateField', this.byId('dateFieldSel').getSelectedKey());

      // Collect multi-combo selections into state
      const af = {
        CompanyCode:             this.byId('filterCoCode').getSelectedKeys(),
        PurchasingOrganization:  this.byId('filterPOrg').getSelectedKeys(),
        PurchasingGroup:         this.byId('filterPGrp').getSelectedKeys(),
        Plant:                   this.byId('filterPlant').getSelectedKeys(),
        Supplier:                this.byId('filterSupplier').getSelectedKeys(),
        MaterialGroup:           this.byId('filterMatGrp').getSelectedKeys(),
        PurchaseOrderType:       this.byId('filterPOType').getSelectedKeys()
      };
      state.setProperty('/activeFilters', af);

      return true;
    },

    onApplyFilters() {
      if (!this._syncFilterStateFromControls()) return;

      this._load();
    },

    onQuickDateSelect(evt) {
      const key = evt.getParameter('item').getKey();
      const drp = this.byId('drpDate');
      const now = new Date();
      let from, to = now;
      if (key === 'ytd') {
        from = new Date(now.getFullYear(), 0, 1);
      } else if (key === 'c_month') {
        from = new Date(now.getFullYear(), now.getMonth(), 1);
      } else if (key === 'l_3_month') {
        from = new Date(now.getFullYear(), now.getMonth() - 2, 1);
      } else if (key === 'c_quarter') {
        const q = Math.floor(now.getMonth() / 3);
        from = new Date(now.getFullYear(), q * 3, 1);
      } else if (key === 'c_year') {
        from = new Date(now.getFullYear(), 0, 1);
      } else if (key === 'l_year') {
        from = new Date(now.getFullYear() - 1, 0, 1);
        to = new Date(now.getFullYear() - 1, 11, 31);
      }
      
      drp.setDateValue(from);
      drp.setSecondDateValue(to);
      this.onDateRangeChange();
    },

    onDateRangeChange() {
      // Clears the validation strip when the user picks a date
      this.byId('dateRequiredStrip').setVisible(false);
    },

    onRefresh() {
      if (!this._syncFilterStateFromControls()) return;
      this._filterValuesLoaded = false;
      this._loadFilterValues().then(() => { this._filterValuesLoaded = true; });
      this._load();
    },

    async onExportToPPTX() {
      if (typeof pptxgen === 'undefined') {
        sap.m.MessageToast.show('PPTX export library is not loaded');
        return;
      }
      
      sap.m.MessageToast.show('Generating export...');
      const pptx = new pptxgen();
      
      const slide = pptx.addSlide();
      slide.background = { fill: 'FFFFFF' };

      // Header
      slide.addText('CPO Viewpoint Dashboard', { x: 0.5, y: 0.3, w: '90%', fontSize: 24, bold: true, color: '002D5A' });
      slide.addText('ASAPIO Spend Lens', { x: 0.5, y: 0.7, w: '90%', fontSize: 14, color: '666666' });
      
      // Info Details
      const ts = new Date().toLocaleString();
      const ds = this._dateLabel();
      slide.addText(`Date Range: ${ds}`, { x: 0.5, y: 1.2, fontSize: 10, color: '333333' });
      slide.addText(`Export Timestamp: ${ts}`, { x: 0.5, y: 1.4, fontSize: 10, color: '333333' });
      slide.addText(`System ID: S/4HANA (API_PURCHASEORDER_2)`, { x: 0.5, y: 1.6, fontSize: 10, color: '333333' });

      // Build out KPI Texts
      const state = this.getOwnerComponent().getModel('state');
      const kpis = state.getProperty('/kpis') || [];
      
      let yOffset = 2.2;
      kpis.forEach((k, i) => {
         const cx = 0.5 + (i * 2.2);
         slide.addText(k.label, { x: cx, y: yOffset, w: 2, fontSize: 12, bold: true, color: '555555' });
         slide.addText(k.value, { x: cx, y: yOffset + 0.3, w: 2, fontSize: 16, bold: true, color: k.color === 'Good' ? '0cce6b' : (k.color === 'Critical' ? 'e22e39' : '1d2d3e') });
         if (k.sub) slide.addText(k.sub, { x: cx, y: yOffset + 0.6, w: 2, fontSize: 9, color: '888888' });
      });

      // Disclaimer
      slide.addText('CONFIDENTIAL - Internal Use Only', { x: 0.5, y: '90%', w: '90%', fontSize: 14, bold: true, color: '888888', align: 'center' });
      slide.addText('This report is automatically synthesized from SAP S/4HANA data source. Verify against source transactions if making financial decisions.', { x: 0.5, y: '95%', w: '90%', fontSize: 8, color: 'aaaaaa', align: 'center' });

      pptx.writeFile({ fileName: `CPO_Viewpoint_${ts.replace(/[\/\s:]/g, '_')}.pptx` });
    },

    onTrendGroupByChange() { this._loadTrend(); },
    onDimSelectChange()    { this._loadDim();   },

    // ── Drill-down handlers (chart clicks / toolbar buttons) ───────

    onTrendDrilldown() {
      this._navToDrilldown('', '', 'Monthly Trend');
    },

    async onCreateAlert() {
      if (!this._alertDialog) {
        this._alertDialog = await sap.ui.core.Fragment.load({
          id: this.getView().getId(),
          name: "spendlens.cockpit.view.CreateAlert",
          controller: this
        });
        this.getView().addDependent(this._alertDialog);
      }
      
      const { filters } = this._params();
      let filtersText = "Global (All Data)";
      if (filters && filters !== '{}') {
        const parsed = JSON.parse(filters);
        const parts = Object.entries(parsed).map(([k, v]) => `${k}: ${v.join(', ')}`);
        if (parts.length) filtersText = parts.join(' | ');
      }
      
      const alertModel = new sap.ui.model.json.JSONModel({
        filtersStr: filters,
        filtersText: filtersText
      });
      this._alertDialog.setModel(alertModel, 'alert');
      
      this._alertDialog.open();
    },

    async onSaveAlert() {
      const metric = this.byId("alertMetric").getSelectedKey() || "SpendAmount";
      const op = this.byId("alertOperator").getSelectedKey() || "Gt";
      const threshold = parseFloat(this.byId("alertThreshold").getValue());
      
      if (isNaN(threshold)) {
        sap.m.MessageToast.show("Please enter a valid threshold");
        return;
      }

      this._alertDialog.setBusy(true);
      try {
        const filtersStr = this._alertDialog.getModel('alert').getProperty('/filtersStr');
        // If there's a dimension mapping, map it. The metric is hardcoded here to simply demonstrate capability on the Trend view.
        await Api.createAlert({
          label: `Spend Trend > ${threshold}`,
          metric: metric,
          dimension: 'Global',       // could be extracted from groupBy
          dimensionValue: 'All',     // could be extracted from grouping
          threshold: threshold,
          isActive: true
        });
        sap.m.MessageToast.show("Alert created successfully");
        this._alertDialog.close();
      } catch(e) {
        sap.m.MessageToast.show("Error creating alert");
      }
      this._alertDialog.setBusy(false);
    },

    onCancelAlert() {
      if (this._alertDialog) this._alertDialog.close();
    },

    onMatGrpDrilldown() {
      this._navToDrilldown('', '', 'All Material Groups');
    },

    onPOTypeDrilldown() {
      this._navToDrilldown('', '', 'All PO Types');
    },

    _navToDrilldown(dim, val, label, dateOverride) {
      const state  = this.getOwnerComponent().getModel('state');
      const router = this.getOwnerComponent().getRouter();
      const af     = state.getProperty('/activeFilters') || {};
      const search = this.byId('dashSearchField')?.getValue() || '';
      // Overlay the clicked dimension value on top of active filters
      const merged = Object.assign({}, af);
      if (dim && val) merged[dim] = [val];
      router.navTo('podrilldown', {
        '?query': {
          dim:       dim || '',
          val:       val || '',
          label:     encodeURIComponent(label || (dim && val ? `${dim}: ${val}` : 'All POs')),
          dateFrom:  dateOverride?.dateFrom || state.getProperty('/dateFrom'),
          dateTo:    dateOverride?.dateTo || state.getProperty('/dateTo'),
          dateField: state.getProperty('/dateField'),
          filters:   encodeURIComponent(JSON.stringify(merged)),
          search:    encodeURIComponent(search)
        }
      });
    },

    // ── State helpers ────────────────────────────────────────────

    _params() {
      const s  = this.getOwnerComponent().getModel('state');
      const af = s.getProperty('/activeFilters') || {};
      const search = this.byId('dashSearchField')?.getValue() || '';
      // Build filters JSON — only include non-empty arrays
      const f  = {};
      Object.entries(af).forEach(([k, v]) => { if (v && v.length) f[k] = v; });
      return {
        dateFrom:  s.getProperty('/dateFrom'),
        dateTo:    s.getProperty('/dateTo'),
        dateField: s.getProperty('/dateField') || 'CreationDate',
        filters:   JSON.stringify(f),
        search:    search
      };
    },

    _dateLabel() {
      const s = this.getOwnerComponent().getModel('state');
      const f = s.getProperty('/dateFrom');
      const t = s.getProperty('/dateTo');
      const fmt = v => v ? new Date(v).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '';
      return `${fmt(f)} – ${fmt(t)}`;
    },

    // ── Filter value population ────────────────────────────────────

    async _loadFilterValues() {
      const state = this.getOwnerComponent().getModel('state');
      const { dateFrom, dateTo, dateField } = this._params();
      if (!dateFrom || !dateTo) return;
      try {
        const raw = await Api.filterValues({ dateFrom, dateTo, dateField });
        const fv  = raw?.value ?? raw ?? {};
        state.setProperty('/filterValues', {
          companyCodes:       fv.companyCodes       || [],
          purchasingOrgs:     fv.purchasingOrgs     || [],
          purchasingGroups:   fv.purchasingGroups   || [],
          plants:             fv.plants             || [],
          materialGroups:     fv.materialGroups     || [],
          purchaseOrderTypes: fv.purchaseOrderTypes || [],
          suppliers:          fv.suppliers          || []
        });
        this._populateDropdown('filterCoCode',  fv.companyCodes);
        this._populateDropdown('filterPOrg',    fv.purchasingOrgs);
        this._populateDropdown('filterPGrp',    fv.purchasingGroups);
        this._populateDropdown('filterPlant',   fv.plants);
        this._populateDropdown('filterSupplier',fv.suppliers);
        this._populateDropdown('filterMatGrp',  fv.materialGroups);
        this._populateDropdown('filterPOType',  fv.purchaseOrderTypes);
      } catch (e) {
        console.warn('FilterValues failed:', e.message);
      }
    },

    _populateDropdown(id, values) {
      const ctrl = this.byId(id);
      if (!ctrl || !Array.isArray(values)) return;
      const current = ctrl.getSelectedKeys();
      ctrl.removeAllItems();
      values.forEach(v => ctrl.addItem(new CoreItem({ key: v, text: v })));
      // Restore selections that are still valid
      const valid = values.filter(v => current.includes(v));
      if (valid.length) ctrl.setSelectedKeys(valid);
    },

    // ── Load orchestration ────────────────────────────────────────

    async _load() {
      const sub = this.byId('dashSubtitle');
      if (sub) sub.setText(this._dateLabel());
      await Promise.all([
        this._loadKpis(),
        this._loadTrend(),
        this._loadDim(),
        this._loadSuppliers(),
        this._loadCategory(),
        this._loadType()
      ]);
    },

    // ── KPI tiles ────────────────────────────────────────────────

    async _loadKpis() {
      const box = this.byId('kpiBox');
      if (!box) return;
      box.setBusy(true);
      let kpi = {};
      try {
        const raw = await Api.kpiSummary(this._params());
        kpi = raw?.value ?? raw ?? {};
      } catch (e) {
        sap.m.MessageToast.show('KPI load failed: ' + e.message);
      } finally {
        box.setBusy(false);
      }

      box.destroyItems();
      const cur = kpi.currency || 'EUR';

      // Keep metrics array for export usage
      const state = this.getOwnerComponent().getModel('state');
      const metricsData = [];

      const addMetric = (label, valueRaw, sub, icon, stateColor, isCompact = false) => {
        const NumberFormat = sap.ui.core.format.NumberFormat;
        const oFormat = NumberFormat.getCurrencyInstance({ showMeasure: false, style: isCompact ? "short" : "standard" });
        const valFormatted = oFormat.format(valueRaw, cur);
        
        let scale = cur;
        let valueStr = valFormatted;
        
        // Extract the short scale letter from SAP UI5 formatter since showMeasure is false
        const match = valFormatted.match(/([a-zA-Z]+)$/);
        if (match) {
           scale = match[1] + ' ' + cur;
           valueStr = valFormatted.replace(match[1], '').trim();
        }

        metricsData.push({ label, value: valueStr + ' ' + scale, sub, color: stateColor });
        this._addTile(box, label, valueStr, sub, icon, stateColor, scale);
      };

      addMetric('Total Spend',         kpi.totalNetAmount,
        `${kpi.totalPOCount || 0} POs`,          'sap-icon://money-bills',       'None', true);
      addMetric('Open PO Value',        kpi.openPOValue,
        'Not yet invoiced',                       'sap-icon://open-folder',       'None', true);
      addMetric('Pending Release',      kpi.pendingReleaseValue,
        `${kpi.pendingReleaseCount || 0} POs`,   'sap-icon://pending',           'Critical', true);
      addMetric('Invoice Backlog',      kpi.outstandingInvoiceValue,
        'GR done, not invoiced',                  'sap-icon://document',          'Critical', true);
      addMetric('Cash Disc. Opp.',      kpi.cashDiscountOpportunity,
        'On open invoices',                       'sap-icon://lead',              'Good', true);
      addMetric('Overdue Deliveries',   kpi.overdueDeliveryValue,
        `${kpi.overdueDeliveryCount || 0} POs`,  'sap-icon://history',           'Error', true);
        
      state.setProperty('/kpis', metricsData);
    },

    _addTile(box, title, val, info, icon, stateCol, scale) {
      // Map basic 'Critical' / 'Error' / 'Good' UI states to standard tile value colors
      let valueColor = sap.m.ValueColor.Neutral;
      if (stateCol === 'Error') valueColor = sap.m.ValueColor.Error;
      if (stateCol === 'Critical') valueColor = sap.m.ValueColor.Critical;
      if (stateCol === 'Good') valueColor = sap.m.ValueColor.Good;

      const tile = new sap.m.GenericTile({
        header: title,
        subheader: info,
        frameType: "OneByOne",
        press: evt => this._onKpiTilePress(evt, title),
        tileContent: [
          new sap.m.TileContent({
            content: [
              new sap.m.NumericContent({
                value: val,
                scale: scale || '',
                icon: icon,
                valueColor: valueColor,
                indicator: 'None', // We don't have trend arrows natively yet
                withMargin: false
              })
            ]
          })
        ]
      });
      tile.addStyleClass("sapUiTinyMarginEnd sapUiTinyMarginBottom sapUiTinyMarginTop");
      box.addItem(tile);
    },

    _onKpiTilePress(evt, header) {
      this._navToDrilldown('', '', header);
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
      if (typeof Chart === 'undefined') return;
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
        labels = [...new Set(rows.map(r => r.label))];
        const totals = Object.entries(series).map(([k, data]) => ({
          key: k,
          total: labels.reduce((sum, l) => sum + Number(data[l] || 0), 0)
        })).sort((a, b) => b.total - a.total);
        const topKeys = totals.slice(0, 3).map(t => t.key);
        const otherKeys = totals.slice(3).map(t => t.key);

        let i  = 0;
        datasets = topKeys.map(k => {
          const data = series[k] || {};
          return {
            label: k,
            data: labels.map(l => data[l] ?? 0),
            borderColor: PALETTE[i % PALETTE.length],
            backgroundColor: PALETTE[i++ % PALETTE.length] + '33',
            borderWidth: 2,
            tension: 0.35,
            fill: false,
            pointRadius: 2,
            pointHoverRadius: 5,
            pointHitRadius: 16
          };
        });

        if (otherKeys.length) {
          datasets.push({
            label: 'Others',
            data: labels.map(l => otherKeys.reduce((sum, k) => sum + Number(series[k]?.[l] || 0), 0)),
            borderColor: '#7f8c9b',
            backgroundColor: 'rgba(127,140,155,0.20)',
            borderDash: [6, 4],
            borderWidth: 2,
            tension: 0.35,
            fill: false,
            pointRadius: 1,
            pointHoverRadius: 4,
            pointHitRadius: 14
          });
        }
      } else {
        labels   = rows.map(r => r.label);
        const ctx = canvas.getContext('2d');
        const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height || 320);
        gradient.addColorStop(0, 'rgba(0,112,243,0.30)');
        gradient.addColorStop(1, 'rgba(0,112,243,0.02)');
        datasets = [{ label: 'Net Spend', data: rows.map(r => r.netAmount),
          borderColor: '#0a6ed1', backgroundColor: gradient,
          borderWidth: 3, tension: 0.3, fill: true, pointRadius: 2,
          pointHoverRadius: 6, pointBackgroundColor: '#0a6ed1', pointHitRadius: 16 }];
      }
      const monthLookup = new Map(rows.map(r => [r.label, { year: r.year, month: r.month }]));
      const currency = rows[0]?.currency || 'EUR';
      this._charts['trendChart'] = new Chart(canvas, {
        type: 'line', data: { labels, datasets },
        options: {
          ...this._baseOptions(),
          interaction: { mode: 'index', intersect: false },
          onClick: (_e, els) => {
            if (!els.length) return;
            const hit = els[0];
            const label = labels[hit.index];
            const month = monthLookup.get(label);
            const selectedGroup = groupBy ? (datasets[hit.datasetIndex]?.label || '') : '';
            const range = month ? this._monthRange(month.year, month.month) : null;
            this._navToDrilldown(
              groupBy || '',
              selectedGroup || '',
              groupBy && selectedGroup ? `Trend: ${label} (${selectedGroup})` : `Trend: ${label}`,
              range || undefined
            );
          },
          plugins: {
            legend: { display: !!groupBy, position: 'bottom' },
            tooltip: {
              callbacks: {
                label: ctx => {
                  const val = Number(ctx.parsed?.y ?? 0);
                  const prev = ctx.dataIndex > 0 ? Number(ctx.dataset.data[ctx.dataIndex - 1] || 0) : null;
                  const delta = prev != null ? val - prev : null;
                  const deltaTxt = delta != null
                    ? ` | MoM ${delta >= 0 ? '+' : ''}${Fmt.compact(delta, currency)}`
                    : '';
                  return ` ${Fmt.compact(val, currency)}${deltaTxt}`;
                }
              }
            }
          },
          scales: {
            x: {
              ticks: { font: { size: 11 }, maxRotation: 0, minRotation: 0 },
              grid: { color: 'rgba(120,130,145,0.08)' }
            },
            y: {
              ticks: { font: { size: 11 }, callback: v => Fmt.compact(v, currency) },
              grid: { color: 'rgba(120,130,145,0.14)' }
            }
          }
        }
      });
    },

    // ── Dimension bar chart ────────────────────────────────────────

    async _loadDim() {
      const dim = this.byId('dimSelect')?.getSelectedKey() || 'CompanyCode';
      try {
        const raw  = await Api.spendByDimension({ ...this._params(), dimension: dim });
        const rows = (raw?.value ?? raw ?? [])
          .sort((a, b) => Number(b?.netAmount || 0) - Number(a?.netAmount || 0))
          .slice(0, 15);
        this._waitForCanvas('dimChart', () => this._drawDim(rows, dim));
      } catch (e) { console.warn('Dim:', e.message); }
    },

    _drawDim(rows, dim) {
      this._destroyChart('dimChart');
      if (typeof Chart === 'undefined') return;
      const canvas = document.getElementById('dimChart');
      if (!canvas) return;
      const currency = rows[0]?.currency || 'EUR';
      const colors = rows.map((_, idx) => idx < 3 ? '#0a6ed1' : (idx < 7 ? '#5b9fe2' : '#b7d4f3'));
      this._charts['dimChart'] = new Chart(canvas, {
        type: 'bar',
        data: {
          labels:   rows.map(r => r.dimensionValue || '(blank)'),
          datasets: [{ label: 'Net Spend', data: rows.map(r => r.netAmount),
            backgroundColor: colors,
            borderColor: colors, borderWidth: 1, borderRadius: 6,
            barPercentage: 0.75, categoryPercentage: 0.9 }]
        },
        options: {
          ...this._baseOptions(), indexAxis: 'y',
          onClick: (_e, els) => {
            if (!els.length) return;
            const val = rows[els[0].index]?.dimensionValue;
            if (val) this._navToDrilldown(dim, val, `${dim}: ${val}`);
          },
          plugins: { legend: { display: false },
            tooltip: { callbacks: { label: ctx => ` ${Fmt.compact(ctx.parsed?.x ?? 0, currency)}` } } },
          scales: {
            x: {
              ticks: { font: { size: 11 }, callback: v => Fmt.compact(v, currency) },
              grid: { color: 'rgba(120,130,145,0.14)' }
            },
            y: {
              ticks: {
                font: { size: 11 },
                callback: (_v, idx) => `${idx + 1}. ${rows[idx]?.dimensionValue || '(blank)'}`
              },
              grid: { display: false }
            }
          }
        }
      });
    },

    _monthRange(year, month) {
      if (!year || !month) return null;
      const from = new Date(year, month - 1, 1);
      const to = new Date(year, month, 0);
      const fmt = d => d.toISOString().split('T')[0];
      return { dateFrom: fmt(from), dateTo: fmt(to) };
    },

    // ── Supplier list ──────────────────────────────────────────────

    async _loadSuppliers() {
      const list = this.byId('supplierList');
      if (!list) return;
      list.setBusy(true);
      try {
        const raw   = await Api.topSuppliers({ ...this._params() });
        const rows  = (raw?.value ?? raw ?? [])
          .sort((a, b) => Number(b?.netAmount || 0) - Number(a?.netAmount || 0))
          .slice(0, 10);
        const total = rows.reduce((s, r) => s + (r.netAmount || 0), 0);
        list.destroyItems();
        rows.forEach((r, i) => {
          const pct = total > 0 ? Math.round(r.netAmount / total * 100) : 0;
          const item = new CustomListItem({
            type: 'Navigation',
            press: () => this._navToDrilldown('Supplier', r.supplier, `Supplier ${r.supplier}`)
          });
          const hbox = new HBox({ alignItems: 'Center', justifyContent: 'SpaceBetween' });
          hbox.addItem(new Text({ text: `${i + 1}.  ${r.supplier}`, width: '42%' }));
          hbox.addItem(new ProgressIndicator({ percentValue: pct, displayValue: `${pct}%`, width: '28%', class: 'sl-prog' }));
          hbox.addItem(new Text({ text: Fmt.compact(r.netAmount, r.currency), textAlign: 'End', width: '28%' }));
          item.addContent(hbox);
          item.addStyleClass('sl-supplier-item');
          list.addItem(item);
        });
      } catch (e) { console.warn('Suppliers:', e.message); }
      finally { list.setBusy(false); }
    },

    // ── Category + Type donuts ─────────────────────────────────────

    async _loadCategory() {
      try {
        const raw  = await Api.spendByDimension({ ...this._params(), dimension: 'MaterialGroup' });
        const rows = (raw?.value ?? raw ?? [])
          .sort((a, b) => Number(b?.netAmount || 0) - Number(a?.netAmount || 0))
          .slice(0, 12);
        this._waitForCanvas('catChart', () => this._drawDoughnut('catChart', rows, 'MaterialGroup'));
      } catch (e) { console.warn('Category:', e.message); }
    },

    async _loadType() {
      try {
        const raw  = await Api.spendByDimension({ ...this._params(), dimension: 'PurchaseOrderType' });
        const rows = (raw?.value ?? raw ?? [])
          .sort((a, b) => Number(b?.netAmount || 0) - Number(a?.netAmount || 0))
          .slice(0, 10);
        this._waitForCanvas('typeChart', () => this._drawDoughnut('typeChart', rows, 'PurchaseOrderType'));
      } catch (e) { console.warn('Type:', e.message); }
    },

    _drawDoughnut(id, rows, dim) {
      this._destroyChart(id);
      if (typeof Chart === 'undefined') return;
      const canvas = document.getElementById(id);
      if (!canvas) return;
      this._charts[id] = new Chart(canvas, {
        type: 'doughnut',
        data: {
          labels:   rows.map(r => r.dimensionValue || '(blank)'),
          datasets: [{ data: rows.map(r => r.netAmount), backgroundColor: PALETTE, borderWidth: 2 }]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          onClick: (_e, els) => {
            if (!els.length) return;
            const val = rows[els[0].index]?.dimensionValue;
            if (val) this._navToDrilldown(dim, val, `${dim}: ${val}`);
          },
          plugins: {
            legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 11 } } },
            tooltip: { callbacks: { label: ctx => ` ${Fmt.compact(ctx.parsed ?? 0, 'EUR')} (${ctx.label})` } }
          }
        }
      });
    },

    // ── Chart utilities ────────────────────────────────────────────

    _baseOptions() {
      return {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: ctx => ` ${Fmt.compact(ctx.parsed?.y ?? ctx.parsed?.x ?? 0, 'EUR')}` } }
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

    Fmt: Fmt  // expose for unit tests
  });
});