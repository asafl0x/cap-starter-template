sap.ui.define([
  'sap/ui/core/mvc/Controller',
  'sap/ui/model/json/JSONModel',
  'sap/m/GenericTile',
  'sap/m/TileContent',
  'sap/m/NumericContent',
  'sap/ui/core/library',
  'spendlens/cockpit/lib/ApiClient',
  'spendlens/cockpit/lib/Formatters'
], function (Controller, JSONModel, GenericTile, TileContent, NumericContent, coreLib, Api, Fmt) {
  'use strict';

  const ValueColor = coreLib.ValueColor;

  function daysOld(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d)) return '';
    return Math.round((Date.now() - d) / 86400000) + 'd old';
  }

  return Controller.extend('spendlens.cockpit.controller.RiskMonitor', {

    fmt: {
      date: v => Fmt.date(v)
    },

    onInit() {
      this.getView().setModel(new JSONModel({
        overdue: [], overdueCount: '—',
        release: [], releaseCount: '—',
        unack:   [], unackCount:   '—',
        cashDiscount: [], discountCount: '—',
        compliance:   [], complianceCount: '—'
      }));

      this.getOwnerComponent().getRouter()
        .attachRouteMatched(evt => {
          if (evt.getParameter('name') === 'risk') this._load();
        }, this);

      sap.ui.getCore().getEventBus()
        .subscribe('spendlens', 'filtersChanged', this._load, this);
    },

    onExit() {
      sap.ui.getCore().getEventBus()
        .unsubscribe('spendlens', 'filtersChanged', this._load, this);
    },

    onRefresh() { this._load(); },

    _state() { return this.getOwnerComponent().getModel('state'); },

    _dateParams() {
      const s = this._state();
      return {
        dateFrom:  s.getProperty('/dateFrom'),
        dateTo:    s.getProperty('/dateTo'),
        dateField: s.getProperty('/dateField')
      };
    },

    _itemDateField() {
      // PurchaseOrderItem projection exposes GoodsReceiptLatestCreationDate as date dimension.
      return 'GoodsReceiptLatestCreationDate';
    },

    async _load() {
      await Promise.all([
        this._loadKpis(),
        this._loadOverdue(),
        this._loadReleaseBacklog(),
        this._loadUnacknowledged(),
        this._loadCashDiscount(),
        this._loadCompliance()
      ]);
    },

    async _loadKpis() {
      const box = this.byId('riskKpiBox');
      if (!box) return;
      const s = this._state();
      try {
        const raw = await Api.kpiSummary({
          dateFrom:  s.getProperty('/dateFrom'),
          dateTo:    s.getProperty('/dateTo'),
          dateField: s.getProperty('/dateField'),
          filters:   JSON.stringify(s.getProperty('/filters') || {})
        });
        const kpi = raw?.value ?? raw ?? {};
        const cur = kpi.currency || 'EUR';
        box.destroyItems();
        this._tile(box, 'Overdue POs',       Fmt.number(kpi.overduePOCount),         Fmt.compact(kpi.overduePOValue, cur),        'sap-icon://alert',            ValueColor.Error);
        this._tile(box, 'Pending Release',   Fmt.compact(kpi.pendingReleaseValue, cur), `${Fmt.number(kpi.pendingReleaseCount)} POs`, 'sap-icon://pending',        ValueColor.Critical);
        this._tile(box, 'Unacknowledged',    Fmt.number(kpi.unacknowledgedPOCount),  '',                                          'sap-icon://notification-2',   ValueColor.Critical);
        this._tile(box, 'Outstanding Inv.',  Fmt.compact(kpi.outstandingInvoiceValue, cur), '',                                   'sap-icon://document',         ValueColor.Critical);
      } catch (e) { console.warn('Risk KPI:', e.message); }
    },

    _tile(box, header, value, footer, icon, valueColor) {
      const t = new GenericTile({
        header, headerImage: icon, frameType: 'TwoByOne',
        tileContent: [new TileContent({
          footer,
          content: new NumericContent({ value: String(value || '—'), valueColor, withMargin: false, scale: '' })
        })]
      });
      t.addStyleClass('sl-kpi-tile');
      box.addItem(t);
    },

    _set(path, rows, countKey) {
      const m = this.getView().getModel();
      m.setProperty(path, rows);
      m.setProperty(countKey, rows.length >= 20 ? '20+' : String(rows.length));
    },

    async _loadOverdue() {
      const { dateFrom, dateTo } = this._dateParams();
      const dateField = this._itemDateField();
      const list = this.byId('overdueList');
      if (list) list.setBusy(true);
      try {
        const raw = await Api.purchaseOrderItems({
          $filter:  `${dateField} ge ${dateFrom} and ${dateField} le ${dateTo} and IsCompletelyDelivered eq false`,
          $top: 20, $orderby: 'NetAmount desc',
          $select: 'PurchaseOrder,PurchaseOrderItem,Plant,NetAmount,DocumentCurrency,GoodsReceiptLatestCreationDate,CompanyCode'
        });
        const rows = (raw?.value ?? raw ?? []).map(r => ({
          ...r,
          _subtitle: `Item ${r.PurchaseOrderItem}  ·  CoCd ${r.CompanyCode || '—'}  ·  Plant ${r.Plant || '—'}`,
          _badge:    'Not Delivered',
          _amount:   Fmt.compact(r.NetAmount, r.DocumentCurrency)
        }));
        this._set('/overdue', rows, '/overdueCount');
      } catch (e) { console.warn('Overdue:', e.message); }
      finally { if (list) list.setBusy(false); }
    },

    async _loadReleaseBacklog() {
      const { dateFrom, dateTo, dateField } = this._dateParams();
      const list = this.byId('releaseList');
      if (list) list.setBusy(true);
      try {
        const raw = await Api.purchaseOrders({
          $filter:  `${dateField} ge ${dateFrom} and ${dateField} le ${dateTo} and ReleaseIsNotCompleted eq true`,
          $top: 20, $orderby: `${dateField} asc`,
          $select: 'PurchaseOrder,CompanyCode,PurchasingOrganization,DocumentCurrency,CreationDate,ReleaseIsNotCompleted'
        });
        const rows = (raw?.value ?? raw ?? []).map(r => ({
          ...r,
          _subtitle: `${r.CompanyCode || '—'}  ·  ${r.PurchasingOrganization || '—'}`,
          _badge:    daysOld(r.CreationDate),
          _amount:   '—'
        }));
        this._set('/release', rows, '/releaseCount');
      } catch (e) { console.warn('Release:', e.message); }
      finally { if (list) list.setBusy(false); }
    },

    async _loadUnacknowledged() {
      const { dateFrom, dateTo } = this._dateParams();
      const dateField = this._itemDateField();
      const list = this.byId('unackList');
      if (list) list.setBusy(true);
      try {
        const raw = await Api.purchaseOrderItems({
          $filter:  `${dateField} ge ${dateFrom} and ${dateField} le ${dateTo} and IsOrderAcknRqd eq true`,
          $top: 20, $orderby: `${dateField} asc`,
          $select: 'PurchaseOrder,PurchaseOrderItem,Plant,CompanyCode,NetAmount,DocumentCurrency,GoodsReceiptLatestCreationDate'
        });
        const rows = (raw?.value ?? raw ?? []).map(r => ({
          ...r,
          _subtitle: `CoCd ${r.CompanyCode || '—'}  ·  Plant ${r.Plant || '—'}`,
          _badge:    daysOld(r.GoodsReceiptLatestCreationDate),
          _amount:   Fmt.compact(r.NetAmount, r.DocumentCurrency)
        }));
        this._set('/unack', rows, '/unackCount');
      } catch (e) { console.warn('Unack:', e.message); }
      finally { if (list) list.setBusy(false); }
    },

    async _loadCashDiscount() {
      const { dateFrom, dateTo, dateField } = this._dateParams();
      const list = this.byId('discountList');
      if (list) list.setBusy(true);
      try {
        const raw = await Api.purchaseOrders({
          $filter:  `${dateField} ge ${dateFrom} and ${dateField} le ${dateTo} and CashDiscount1Percent gt 0`,
          $top: 20, $orderby: `${dateField} desc`,
          $select: 'PurchaseOrder,Supplier,DocumentCurrency,DownPaymentAmount,CashDiscount1Percent,CashDiscount1Days,CreationDate'
        });
        const rows = (raw?.value ?? raw ?? []).map(r => {
          const savingBase = Number(r.DownPaymentAmount) || 0;
          const saving = savingBase * Number(r.CashDiscount1Percent) / 100;
          return {
            ...r,
            _subtitle: `${r.Supplier || '—'}  ·  ${r.CashDiscount1Percent}% discount`,
            _badge:    r.CashDiscount1Days ? `${r.CashDiscount1Days}d deadline` : '',
            _amount:   Fmt.compact(saving, r.DocumentCurrency)
          };
        });
        this._set('/cashDiscount', rows, '/discountCount');
      } catch (e) { console.warn('CashDiscount:', e.message); }
      finally { if (list) list.setBusy(false); }
    },

    async _loadCompliance() {
      const { dateFrom, dateTo } = this._dateParams();
      const dateField = this._itemDateField();
      const list = this.byId('complianceList');
      if (list) list.setBusy(true);
      try {
        const raw = await Api.purchaseOrderItems({
          $filter:  `${dateField} ge ${dateFrom} and ${dateField} le ${dateTo} and (PurgSafetyDataSheetStatus ne 'N' or PurgProductMarketabilityStatus ne 'N' or PurgProdCmplncDngrsGoodsStatus ne 'N')`,
          $top: 20, $orderby: 'NetAmount desc',
          $select: 'PurchaseOrder,PurchaseOrderItem,MaterialGroup,CompanyCode,NetAmount,DocumentCurrency,PurgSafetyDataSheetStatus,PurgProductMarketabilityStatus,PurgProdCmplncDngrsGoodsStatus'
        });
        const rows = (raw?.value ?? raw ?? []).map(r => {
          const flags = [];
          if (r.PurgSafetyDataSheetStatus        && r.PurgSafetyDataSheetStatus        !== 'N') flags.push('SDS');
          if (r.PurgProductMarketabilityStatus    && r.PurgProductMarketabilityStatus    !== 'N') flags.push('Marketability');
          if (r.PurgProdCmplncDngrsGoodsStatus    && r.PurgProdCmplncDngrsGoodsStatus    !== 'N') flags.push('Dangerous Goods');
          return {
            ...r,
            _subtitle: `CoCd ${r.CompanyCode || '—'}  ·  MatGrp ${r.MaterialGroup || '—'}`,
            _badge:    flags.join(', '),
            _amount:   Fmt.compact(r.NetAmount, r.DocumentCurrency)
          };
        });
        this._set('/compliance', rows, '/complianceCount');
      } catch (e) { console.warn('Compliance:', e.message); }
      finally { if (list) list.setBusy(false); }
    }
  });
});
