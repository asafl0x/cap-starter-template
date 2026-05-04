sap.ui.define([
  'sap/ui/core/mvc/Controller',
  'spendlens/cockpit/lib/ApiClient',
  'spendlens/cockpit/lib/Formatters',
], function (Controller, Api, Fmt) {
  'use strict';

  const PAGE_SIZE_DEFAULT = 50;
  const ORG_FILTERS = [
    { key: 'CompanyCode',           label: 'Company Code',  placeholder: 'e.g. 1000' },
    { key: 'PurchasingOrganization',label: 'Purch. Org',    placeholder: 'e.g. 1000' },
    { key: 'PurchasingGroup',       label: 'Purch. Group',  placeholder: 'e.g. 001'  },
    { key: 'Plant',                 label: 'Plant',         placeholder: 'e.g. 0001' },
    { key: 'Supplier',              label: 'Supplier',      placeholder: 'e.g. 1234' },
    { key: 'MaterialGroup',         label: 'Mat. Group',    placeholder: 'e.g. L001' },
  ];

  return Controller.extend('spendlens.cockpit.controller.POList', {

    onInit() {
      this._skip = 0;
      this._pageSize = PAGE_SIZE_DEFAULT;
      this._orgFilterValues = {};

      const bus = sap.ui.getCore().getEventBus();
      bus.subscribe('spendlens', 'filtersChanged', this._onFiltersChanged, this);

      this.getOwnerComponent().getRouter().attachRouteMatched(evt => {
        if (evt.getParameter('name') === 'polist') {
          this._skip = 0;
          this._renderOrgFilters();
          this._wireControls();
          this._load();
        }
      }, this);

      this.getView().addEventDelegate({ onAfterRendering: () => {
        this._renderOrgFilters();
        this._wireControls();
      }});
    },

    onExit() {
      sap.ui.getCore().getEventBus().unsubscribe('spendlens', 'filtersChanged', this._onFiltersChanged, this);
    },

    _onFiltersChanged() { this._skip = 0; this._load(); },

    _renderOrgFilters() {
      const wrap = document.getElementById('poFilters');
      if (!wrap || wrap._rendered) return;
      wrap._rendered = true;

      ORG_FILTERS.forEach(f => {
        const label = document.createElement('label');
        label.style.cssText = 'display:flex;flex-direction:column;gap:3px;font-size:11px;color:#667085;';
        label.textContent = f.label;
        const input = document.createElement('input');
        input.type = 'text';
        input.placeholder = f.placeholder;
        input.style.cssText = 'border:1px solid #d0d5dd;border-radius:6px;padding:4px 8px;font-size:13px;width:100px;';
        input.addEventListener('change', () => {
          this._orgFilterValues[f.key] = input.value.trim();
          this._skip = 0;
          this._load();
        });
        label.appendChild(input);
        wrap.appendChild(label);
      });
    },

    _wireControls() {
      const wire = (id, fn) => { const el = document.getElementById(id); if (el && !el._wired) { el._wired = true; el.addEventListener('click', fn); } };
      wire('btnRefresh', () => { this._skip = 0; this._load(); });
      wire('btnExport',  () => this._exportCSV());
      wire('btnPrev',    () => { if (this._skip >= this._pageSize) { this._skip -= this._pageSize; this._load(); } });
      wire('btnNext',    () => { this._skip += this._pageSize; this._load(); });

      const pageSel = document.getElementById('pageSizeSelect');
      if (pageSel && !pageSel._wired) {
        pageSel._wired = true;
        pageSel.addEventListener('change', () => { this._pageSize = parseInt(pageSel.value); this._skip = 0; this._load(); });
      }

      ['chkPendingRelease', 'chkNotDelivered', 'chkOpenInvoice'].forEach(id => {
        const el = document.getElementById(id);
        if (el && !el._wired) { el._wired = true; el.addEventListener('change', () => { this._skip = 0; this._load(); }); }
      });
    },

    _buildFilter() {
      const state = this.getOwnerComponent().getModel('state');
      const dateFrom  = state.getProperty('/dateFrom');
      const dateTo    = state.getProperty('/dateTo');
      const dateField = state.getProperty('/dateField');
      const parts = [];
      if (dateFrom) parts.push(`${dateField} ge ${dateFrom}`);
      if (dateTo)   parts.push(`${dateField} le ${dateTo}`);

      Object.entries(this._orgFilterValues).forEach(([k, v]) => {
        if (v) parts.push(`${k} eq '${v.replace(/'/g, "''")}'`);
      });

      if (document.getElementById('chkPendingRelease')?.checked) parts.push(`ReleaseIsNotCompleted eq true`);
      if (document.getElementById('chkNotDelivered')?.checked)   parts.push(`IsCompletelyDelivered eq false`);
      if (document.getElementById('chkOpenInvoice')?.checked)    parts.push(`InvoiceIsExpected eq true and IsFinallyInvoiced eq false`);

      return parts.join(' and ');
    },

    async _load() {
      const tbody = document.getElementById('poTableBody');
      if (tbody) tbody.innerHTML = '<tr><td colspan="11" style="text-align:center;padding:32px;color:#667085;">Loading…</td></tr>';

      try {
        const filter  = this._buildFilter();
        const state   = this.getOwnerComponent().getModel('state');
        const dateField = state.getProperty('/dateField');
        const raw = await Api.purchaseOrderItems({
          $filter:  filter,
          $top:     this._pageSize,
          $skip:    this._skip,
          $orderby: `${dateField} desc`,
          $select:  'PurchaseOrder,PurchaseOrderItem,CompanyCode,Plant,PurchasingOrganization,PurchasingGroup,Supplier,MaterialGroup,NetAmount,DocumentCurrency,CreationDate,ReleaseIsNotCompleted,IsCompletelyDelivered,IsFinallyInvoiced',
        });

        const rows = raw?.value ?? [];
        this._renderRows(rows);

        const count = document.getElementById('poCount');
        if (count) count.textContent = `${this._skip + 1}–${this._skip + rows.length} shown`;
        const pageInfo = document.getElementById('pageInfo');
        if (pageInfo) pageInfo.textContent = `Page ${Math.floor(this._skip / this._pageSize) + 1}`;

        const btnPrev = document.getElementById('btnPrev');
        const btnNext = document.getElementById('btnNext');
        if (btnPrev) btnPrev.disabled = this._skip === 0;
        if (btnNext) btnNext.disabled = rows.length < this._pageSize;
      } catch (e) {
        if (tbody) tbody.innerHTML = `<tr><td colspan="11" style="text-align:center;padding:24px;color:#e53e3e;">Error: ${e.message}</td></tr>`;
      }
    },

    _renderRows(rows) {
      const tbody = document.getElementById('poTableBody');
      if (!tbody) return;
      if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="11" style="text-align:center;padding:32px;color:#667085;">No data found. Adjust filters or date range.</td></tr>';
        return;
      }
      tbody.innerHTML = '';
      rows.forEach((r, i) => {
        const tr = document.createElement('tr');
        tr.style.cssText = `background:${i % 2 === 0 ? '#fff' : '#fafafa'};border-bottom:1px solid #f0f2f5;transition:background 0.15s;`;
        tr.addEventListener('mouseenter', () => { tr.style.background = '#eff6ff'; });
        tr.addEventListener('mouseleave', () => { tr.style.background = i % 2 === 0 ? '#fff' : '#fafafa'; });

        const releaseState = r.ReleaseIsNotCompleted ? 'warning' : 'success';
        const releaseText  = r.ReleaseIsNotCompleted ? 'Pending' : 'Released';
        const delivState   = r.IsCompletelyDelivered  ? 'success' : 'neutral';
        const delivText    = r.IsCompletelyDelivered  ? 'Complete' : 'Partial';

        tr.innerHTML = `
          <td style="padding:10px 16px;font-weight:600;color:#0070f3;white-space:nowrap;">${r.PurchaseOrder || ''}</td>
          <td style="padding:10px 8px;color:#667085;">${r.PurchaseOrderItem || ''}</td>
          <td style="padding:10px 8px;">${r.CompanyCode || ''}</td>
          <td style="padding:10px 8px;">${r.Plant || ''}</td>
          <td style="padding:10px 8px;font-weight:500;">${r.Supplier || ''}</td>
          <td style="padding:10px 8px;">${r.MaterialGroup || ''}</td>
          <td style="padding:10px 8px;text-align:right;font-weight:600;">${Fmt.number(r.NetAmount, 2)}</td>
          <td style="padding:10px 8px;">${r.DocumentCurrency || ''}</td>
          <td style="padding:10px 8px;text-align:center;"><span class="sl-badge ${releaseState}">${releaseText}</span></td>
          <td style="padding:10px 8px;text-align:center;"><span class="sl-badge ${delivState}">${delivText}</span></td>
          <td style="padding:10px 8px;color:#667085;white-space:nowrap;">${Fmt.date(r.CreationDate)}</td>`;
        tbody.appendChild(tr);
      });
    },

    async _exportCSV() {
      const btn = document.getElementById('btnExport');
      if (btn) { btn.disabled = true; btn.textContent = '⏳ Exporting…'; }
      try {
        const state   = this.getOwnerComponent().getModel('state');
        const csvText = await Api.exportPOItems({
          dateFrom:  state.getProperty('/dateFrom'),
          dateTo:    state.getProperty('/dateTo'),
          dateField: state.getProperty('/dateField'),
          filters:   JSON.stringify(this._orgFilterValues),
          maxRows:   5000,
        });
        const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
        const url  = URL.createObjectURL(blob);
        const a    = document.createElement('a');
        a.href     = url;
        a.download = `SpendLens_PO_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      } catch (e) {
        sap.m.MessageToast.show(`Export failed: ${e.message}`);
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = '⬇ Export CSV'; }
      }
    },
  });
});
