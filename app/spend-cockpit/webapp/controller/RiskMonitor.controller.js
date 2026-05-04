sap.ui.define([
  'sap/ui/core/mvc/Controller',
  'spendlens/cockpit/lib/ApiClient',
  'spendlens/cockpit/lib/Formatters',
], function (Controller, Api, Fmt) {
  'use strict';

  function daysBetween(dateStr, today) {
    const d = new Date(dateStr);
    if (isNaN(d)) return null;
    return Math.round((today - d) / 86400000);
  }

  return Controller.extend('spendlens.cockpit.controller.RiskMonitor', {

    onInit() {
      const bus = sap.ui.getCore().getEventBus();
      bus.subscribe('spendlens', 'filtersChanged', this._onFiltersChanged, this);

      this.getOwnerComponent().getRouter().attachRouteMatched(evt => {
        if (evt.getParameter('name') === 'risk') this._load();
      }, this);

      this.getView().addEventDelegate({ onAfterRendering: () => this._load() });
    },

    onExit() {
      sap.ui.getCore().getEventBus().unsubscribe('spendlens', 'filtersChanged', this._onFiltersChanged, this);
    },

    _onFiltersChanged() { this._load(); },

    _params() {
      const state = this.getOwnerComponent().getModel('state');
      return {
        dateFrom:  state.getProperty('/dateFrom'),
        dateTo:    state.getProperty('/dateTo'),
        dateField: state.getProperty('/dateField'),
      };
    },

    async _load() {
      await Promise.all([
        this._loadOverdue(),
        this._loadReleaseBacklog(),
        this._loadUnacknowledged(),
        this._loadCashDiscount(),
        this._loadCompliance(),
      ]);
    },

    async _loadOverdue() {
      const today  = new Date(); today.setHours(0,0,0,0);
      const todayS = today.toISOString().split('T')[0];
      const { dateFrom, dateField } = this._params();

      try {
        const raw = await Api.purchaseOrderItems({
          $filter:  `${dateField} ge ${dateFrom} and GoodsReceiptLatestCreationDate lt ${todayS} and IsCompletelyDelivered eq false`,
          $top:     20,
          $orderby: 'GoodsReceiptLatestCreationDate asc',
          $select:  'PurchaseOrder,PurchaseOrderItem,Plant,Supplier,NetAmount,DocumentCurrency,GoodsReceiptLatestCreationDate',
        });
        const rows = raw?.value ?? [];
        const el   = document.getElementById('overdueCount');
        if (el) el.textContent = rows.length >= 20 ? '20+' : String(rows.length);

        this._renderRiskList('overdueList', rows, r => ({
          title:  `${r.PurchaseOrder} / ${r.PurchaseOrderItem}`,
          detail: `Plant: ${r.Plant || '—'} · Supplier: ${r.Supplier || '—'}`,
          amount: Fmt.compact(r.NetAmount, r.DocumentCurrency),
          badge:  r.GoodsReceiptLatestCreationDate ? `${daysBetween(r.GoodsReceiptLatestCreationDate, today)}d overdue` : '',
        }));
      } catch (e) {
        this._renderError('overdueList', e);
      }
    },

    async _loadReleaseBacklog() {
      const today  = new Date(); today.setHours(0,0,0,0);
      const { dateFrom, dateTo, dateField } = this._params();
      try {
        const raw = await Api.purchaseOrderItems({
          $filter:  `${dateField} ge ${dateFrom} and ${dateField} le ${dateTo} and ReleaseIsNotCompleted eq true`,
          $top:     20,
          $orderby: `${dateField} asc`,
          $select:  'PurchaseOrder,PurchaseOrderItem,CompanyCode,NetAmount,DocumentCurrency,CreationDate',
        });
        const rows = raw?.value ?? [];
        const el   = document.getElementById('releaseCount');
        if (el) el.textContent = rows.length >= 20 ? '20+' : String(rows.length);

        this._renderRiskList('releaseList', rows, r => ({
          title:  `${r.PurchaseOrder} / ${r.PurchaseOrderItem}`,
          detail: `Co. Code: ${r.CompanyCode || '—'}`,
          amount: Fmt.compact(r.NetAmount, r.DocumentCurrency),
          badge:  r.CreationDate ? `${daysBetween(r.CreationDate, today)}d old` : '',
        }));
      } catch (e) {
        this._renderError('releaseList', e);
      }
    },

    async _loadUnacknowledged() {
      const { dateFrom, dateTo, dateField } = this._params();
      try {
        const raw = await Api.purchaseOrderItems({
          $filter:  `${dateField} ge ${dateFrom} and ${dateField} le ${dateTo} and IsOrderAcknRqd eq true`,
          $top:     20,
          $orderby: `${dateField} asc`,
          $select:  'PurchaseOrder,PurchaseOrderItem,Supplier,NetAmount,DocumentCurrency,CreationDate',
        });
        const rows = raw?.value ?? [];
        const el   = document.getElementById('unackCount');
        if (el) el.textContent = rows.length >= 20 ? '20+' : String(rows.length);

        this._renderRiskList('unackList', rows, r => ({
          title:  `${r.PurchaseOrder} / ${r.PurchaseOrderItem}`,
          detail: `Supplier: ${r.Supplier || '—'}`,
          amount: Fmt.compact(r.NetAmount, r.DocumentCurrency),
          badge:  '',
        }));
      } catch (e) {
        this._renderError('unackList', e);
      }
    },

    async _loadCashDiscount() {
      const { dateFrom, dateTo, dateField } = this._params();
      try {
        const raw = await Api.purchaseOrderItems({
          $filter:  `${dateField} ge ${dateFrom} and ${dateField} le ${dateTo} and CashDiscount1Percent gt 0 and IsFinallyInvoiced eq false`,
          $top:     20,
          $orderby: 'NetAmount desc',
          $select:  'PurchaseOrder,PurchaseOrderItem,Supplier,NetAmount,DocumentCurrency,CashDiscount1Percent,CashDiscount1Days',
        });
        const rows = raw?.value ?? [];
        const el   = document.getElementById('discountCount');
        if (el) el.textContent = rows.length >= 20 ? '20+' : String(rows.length);

        this._renderRiskList('discountList', rows, r => {
          const saving = (Number(r.NetAmount) * Number(r.CashDiscount1Percent) / 100);
          return {
            title:  `${r.PurchaseOrder} / ${r.PurchaseOrderItem}`,
            detail: `Supplier: ${r.Supplier || '—'} · ${r.CashDiscount1Percent}% discount`,
            amount: Fmt.compact(saving, r.DocumentCurrency),
            badge:  r.CashDiscount1Days ? `${r.CashDiscount1Days}d deadline` : '',
          };
        });
      } catch (e) {
        this._renderError('discountList', e);
      }
    },

    async _loadCompliance() {
      const { dateFrom, dateTo, dateField } = this._params();
      const complianceFilter = `${dateField} ge ${dateFrom} and ${dateField} le ${dateTo} and (PurgSafetyDataSheetStatus ne 'N' or PurgProductMarketabilityStatus ne 'N' or PurgProdCmplncDngrsGoodsStatus ne 'N')`;
      try {
        const raw = await Api.purchaseOrderItems({
          $filter:  complianceFilter,
          $top:     20,
          $orderby: 'NetAmount desc',
          $select:  'PurchaseOrder,PurchaseOrderItem,Supplier,MaterialGroup,NetAmount,DocumentCurrency,PurgSafetyDataSheetStatus,PurgProductMarketabilityStatus,PurgProdCmplncDngrsGoodsStatus',
        });
        const rows = raw?.value ?? [];
        const el   = document.getElementById('complianceCount');
        if (el) el.textContent = rows.length >= 20 ? '20+' : String(rows.length);

        this._renderRiskList('complianceList', rows, r => {
          const flags = [];
          if (r.PurgSafetyDataSheetStatus && r.PurgSafetyDataSheetStatus !== 'N') flags.push('SDS');
          if (r.PurgProductMarketabilityStatus && r.PurgProductMarketabilityStatus !== 'N') flags.push('Marketability');
          if (r.PurgProdCmplncDngrsGoodsStatus && r.PurgProdCmplncDngrsGoodsStatus !== 'N') flags.push('Dangerous Goods');
          return {
            title:  `${r.PurchaseOrder} / ${r.PurchaseOrderItem}`,
            detail: `Supplier: ${r.Supplier || '—'} · MatGrp: ${r.MaterialGroup || '—'}`,
            amount: Fmt.compact(r.NetAmount, r.DocumentCurrency),
            badge:  flags.join(', '),
          };
        });
      } catch (e) {
        this._renderError('complianceList', e);
      }
    },

    _renderRiskList(containerId, rows, mapper) {
      const wrap = document.getElementById(containerId);
      if (!wrap) return;
      if (!rows.length) {
        wrap.innerHTML = '<div style="padding:20px 20px;color:#667085;font-size:13px;text-align:center;">✓ No items</div>';
        return;
      }
      wrap.innerHTML = '';
      rows.forEach(r => {
        const mapped = mapper(r);
        const row = document.createElement('div');
        row.className = 'sl-risk-row';
        row.innerHTML = `
          <div style="flex:1;">
            <div class="sl-risk-po">${mapped.title}</div>
            <div class="sl-risk-detail">${mapped.detail}</div>
          </div>
          <div>
            <div class="sl-risk-amount">${mapped.amount}</div>
            ${mapped.badge ? `<div class="sl-risk-days">${mapped.badge}</div>` : ''}
          </div>`;
        wrap.appendChild(row);
      });
    },

    _renderError(containerId, e) {
      const wrap = document.getElementById(containerId);
      if (wrap) wrap.innerHTML = `<div style="padding:16px 20px;color:#e53e3e;font-size:12px;">Error: ${e.message}</div>`;
    },
  });
});
