sap.ui.define([
  'sap/ui/core/mvc/Controller',
  'sap/ui/model/json/JSONModel',
  'spendlens/cockpit/lib/ApiClient',
  'spendlens/cockpit/lib/Formatters'
], function (Controller, JSONModel, Api, Fmt) {
  'use strict';

  const PALETTE = ['#0a6ed1', '#2f7ed8', '#5b9fe2', '#8dbdea'];

  const GROUP_MAP = {
    CompanyCode: 'companyCode',
    Plant: 'plant',
    CreatedByUser: 'createdByUser',
    PurchasingOrganization: 'purchasingOrganization',
    PurchasingGroup: 'purchasingGroup'
  };

  const KPI_MAP = {
    'Total Spend': 'total-spend',
    'Open PO Value': 'open-po-value',
    'Pending Release': 'pending-release',
    'Invoice Backlog': 'invoice-backlog',
    'Cash Disc. Opp.': 'cash-disc-opp',
    'Overdue Deliveries': 'overdue-deliveries',
    'Forecast (Run-rate)': 'forecast-run-rate'
  };

  const ROUTE_KPI_MAP = {
    kpiTotalSpend: { id: 'total-spend', label: 'Total Spend' },
    kpiOpenPoValue: { id: 'open-po-value', label: 'Open PO Value' },
    kpiPendingRelease: { id: 'pending-release', label: 'Pending Release' },
    kpiInvoiceBacklog: { id: 'invoice-backlog', label: 'Invoice Backlog' },
    kpiCashDiscOpp: { id: 'cash-disc-opp', label: 'Cash Disc. Opp.' },
    kpiOverdueDeliveries: { id: 'overdue-deliveries', label: 'Overdue Deliveries' },
    kpiForecastRunRate: { id: 'forecast-run-rate', label: 'Forecast (Run-rate)' }
  };

  return Controller.extend('spendlens.cockpit.controller.KpiDetail', {
    onInit() {
      this.getView().setModel(new JSONModel({
        rows: [],
        showDataSource: false,
        monthlyHistory: [],
        summary: {
          totalValue: '0',
          currency: 'EUR',
          monthCount: 0,
          momDelta: '0',
          momDeltaValue: 0
        }
      }), 'kpi');
      const router = this.getOwnerComponent().getRouter();
      ['kpidetail', ...Object.keys(ROUTE_KPI_MAP)].forEach(routeName => {
        router.getRoute(routeName)?.attachPatternMatched(this._onMatched, this);
      });
    },

    onExit() {
      this._destroyTrendChart();
    },

    _onMatched(evt) {
      const routeName = evt.getParameter('name');
      const args = evt.getParameter('arguments') || {};
      const query = args['?query'] || {};
      const routeKpi = ROUTE_KPI_MAP[routeName] || {};
      this._kpiId = args.kpiId || routeKpi.id || 'total-spend';
      this._kpiLabel = query.kpiLabel ? decodeURIComponent(query.kpiLabel) : (routeKpi.label || this._kpiId);
      this._extraDim = query.extraDim || '';
      this._extraVal = query.extraVal || '';

      const state = this.getOwnerComponent().getModel('state');
      const dr = this.byId('kpiDateRange');
      const from = query.dateFrom || state.getProperty('/dateFrom');
      const to = query.dateTo || state.getProperty('/dateTo');
      if (from) dr.setDateValue(new Date(from));
      if (to) dr.setSecondDateValue(new Date(to));
      this.byId('kpiDateField').setSelectedKey(query.dateField || state.getProperty('/dateField') || 'CreationDate');
      this.byId('kpiSearch').setValue(query.search ? decodeURIComponent(query.search) : '');

      const af = state.getProperty('/activeFilters') || {};
      this.byId('kpiFilterCoCode')?.setSelectedKeys(af.CompanyCode || []);
      this.byId('kpiFilterPlant')?.setSelectedKeys(af.Plant || []);
      this.byId('kpiFilterReqUser')?.setSelectedKeys(af.CreatedByUser || []);
      this.byId('kpiFilterPOrg')?.setSelectedKeys(af.PurchasingOrganization || []);
      this.byId('kpiFilterPGrp')?.setSelectedKeys(af.PurchasingGroup || []);

      const rev = Object.entries(KPI_MAP).find(([, id]) => id === this._kpiId);
      this.byId('kpiDetailTitle').setText(`KPI Documents - ${rev ? rev[0] : this._kpiLabel}`);
      this._load();
    },

    onAutoFilterChange() {
      clearTimeout(this._timer);
      this._timer = setTimeout(() => this._load(), 250);
    },

    onRefresh() {
      this._load();
    },

    onBack() {
      this.getOwnerComponent().getRouter().navTo('dashboard');
    },

    onToggleDataSource() {
      const m = this.getView().getModel('kpi');
      m.setProperty('/showDataSource', !m.getProperty('/showDataSource'));
    },

    _collectParams() {
      const state = this.getOwnerComponent().getModel('state');
      const dr = this.byId('kpiDateRange');
      const fmt = d => d ? d.toISOString().split('T')[0] : '';
      const dateFrom = fmt(dr.getDateValue()) || state.getProperty('/dateFrom');
      const dateTo = fmt(dr.getSecondDateValue()) || state.getProperty('/dateTo');
      const dateField = this.byId('kpiDateField').getSelectedKey() || state.getProperty('/dateField') || 'CreationDate';
      const search = this.byId('kpiSearch').getValue() || '';
      const filters = {
        CompanyCode: this.byId('kpiFilterCoCode')?.getSelectedKeys() || [],
        Plant: this.byId('kpiFilterPlant')?.getSelectedKeys() || [],
        CreatedByUser: this.byId('kpiFilterReqUser')?.getSelectedKeys() || [],
        PurchasingOrganization: this.byId('kpiFilterPOrg')?.getSelectedKeys() || [],
        PurchasingGroup: this.byId('kpiFilterPGrp')?.getSelectedKeys() || [],
        Supplier: state.getProperty('/activeFilters/Supplier') || [],
        MaterialGroup: state.getProperty('/activeFilters/MaterialGroup') || [],
        PurchaseOrderType: state.getProperty('/activeFilters/PurchaseOrderType') || []
      };
      if (this._extraDim && this._extraVal) {
        filters[this._extraDim] = [this._extraVal];
      }

      // keep shared state synchronized for cross-page consistency
      state.setProperty('/activeFilters', filters);
      return { dateFrom, dateTo, dateField, search, filters: JSON.stringify(filters) };
    },

    async _load() {
      const p = this._collectParams();
      const table = this.byId('kpiDocsTable');
      table.setBusy(true);
      try {
        const raw = await Api.kpiDocuments({ kpiId: this._kpiId, ...p });
        const rows = raw?.value ?? raw ?? [];
        const groupBy = this.byId('kpiGroupBy').getSelectedKey() || 'CompanyCode';
        const key = GROUP_MAP[groupBy] || 'companyCode';

        // Defensive clamp so outdated rows can never leak into UI if backend/date semantics differ.
        const fromMs = p.dateFrom ? new Date(p.dateFrom).getTime() : Number.NEGATIVE_INFINITY;
        const toMs = p.dateTo ? new Date(p.dateTo).getTime() : Number.POSITIVE_INFINITY;
        const dateFieldName = p.dateField === 'LastChangeDateTime' ? 'lastChangeDateTime' : 'creationDate';

        const decorated = rows
          .filter(r => {
            const rawDate = r[dateFieldName] || r.creationDate || r.lastChangeDateTime;
            const t = rawDate ? new Date(rawDate).getTime() : NaN;
            if (!Number.isFinite(t)) return false;
            return t >= fromMs && t <= toMs;
          })
          .map(r => ({ ...r, groupValue: r[key] || '(blank)' }))
          .sort((a, b) => {
            const g = String(a.groupValue).localeCompare(String(b.groupValue));
            if (g !== 0) return g;
            return Number(b.totalNetAmount || 0) - Number(a.totalNetAmount || 0);
          });

        const total = decorated.reduce((s, r) => s + Number(r.totalNetAmount || 0), 0);
        const monthlyHistory = this._buildMonthlyHistory(decorated, p.dateField);
        const currency = decorated[0]?.documentCurrency || 'EUR';
        const monthCount = monthlyHistory.length;
        const currentMonth = monthlyHistory[monthCount - 1]?.amount || 0;
        const prevMonth = monthlyHistory[monthCount - 2]?.amount || 0;
        const delta = currentMonth - prevMonth;

        this.getView().getModel('kpi').setProperty('/rows', decorated);
        this.getView().getModel('kpi').setProperty('/monthlyHistory', monthlyHistory.map(m => ({
          ...m,
          amountText: Fmt.compact(m.amount, currency)
        })));
        this.getView().getModel('kpi').setProperty('/summary', {
          totalValue: Fmt.compact(total, currency),
          currency,
          monthCount,
          momDelta: Fmt.compact(delta, currency),
          momDeltaValue: delta
        });

        this._drawTrend(monthlyHistory, currency);
        this.byId('kpiDocCount').setText(`${decorated.length} documents`);
        this.byId('kpiDocAmount').setText(`Total: ${Fmt.compact(total, currency)}`);
      } catch (e) {
        sap.m.MessageToast.show('Failed to load KPI documents: ' + e.message);
      } finally {
        table.setBusy(false);
      }
    },

    _buildMonthlyHistory(rows, dateField) {
      const map = new Map();
      rows.forEach(r => {
        const raw = dateField === 'LastChangeDateTime' ? (r.lastChangeDateTime || r.creationDate) : (r.creationDate || r.lastChangeDateTime);
        const d = raw ? new Date(raw) : null;
        if (!d || Number.isNaN(d.getTime())) return;
        const y = d.getFullYear();
        const m = d.getMonth() + 1;
        const key = `${y}-${String(m).padStart(2, '0')}`;
        const cur = map.get(key) || { year: y, month: m, amount: 0, documents: 0 };
        cur.amount += Number(r.totalNetAmount || 0);
        cur.documents += 1;
        map.set(key, cur);
      });

      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return [...map.values()]
        .sort((a, b) => (a.year - b.year) || (a.month - b.month))
        .map(m => ({
          ...m,
          label: `${months[m.month - 1]} ${m.year}`
        }));
    },

    _drawTrend(monthlyHistory, currency) {
      this._destroyTrendChart();
      if (typeof Chart === 'undefined') return;
      const canvas = document.getElementById('kpiTrendChart');
      if (!canvas) return;

      this._trendChart = new Chart(canvas, {
        type: 'line',
        data: {
          labels: monthlyHistory.map(m => m.label),
          datasets: [{
            label: 'Monthly KPI Spend',
            data: monthlyHistory.map(m => m.amount),
            borderColor: PALETTE[0],
            backgroundColor: 'rgba(10,110,209,0.12)',
            borderWidth: 2,
            tension: 0.3,
            fill: true,
            pointRadius: 2,
            pointHoverRadius: 5
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: ctx => ` ${Fmt.compact(ctx.parsed?.y ?? 0, currency)}`
              }
            }
          },
          scales: {
            x: { ticks: { font: { size: 11 } } },
            y: {
              ticks: {
                font: { size: 11 },
                callback: v => Fmt.compact(v, currency)
              }
            }
          }
        }
      });
    },

    _destroyTrendChart() {
      if (this._trendChart) {
        this._trendChart.destroy();
        this._trendChart = null;
      }
    }
  });
});
