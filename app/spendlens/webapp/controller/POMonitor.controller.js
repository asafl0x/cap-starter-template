// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
sap.ui.define([
  'sap/ui/core/mvc/Controller',
  'spendlens/app/lib/ApiClient',
  'spendlens/app/lib/Formatters',
  'spendlens/app/lib/DataLineage',
  'spendlens/app/lib/DeepLinks',
  'spendlens/app/lib/FilterUtils',
  'spendlens/app/lib/POMonitorUtils',
  'spendlens/app/lib/Labels'
], function (Controller, Api, Fmt, Lineage, DeepLinks, FilterUtils, POMonitorUtils, Labels) {
  'use strict';

  const TABS = [
    { key: 'all',            label: 'All POs',         icon: null },
    { key: 'overdue',        label: 'Overdue',         icon: 'error' },
    { key: 'pendingRelease', label: 'Pending Release', icon: 'warning' },
    { key: 'unacknowledged', label: 'Unacknowledged',  icon: null },
    { key: 'blocked',        label: 'Blocked',         icon: 'error' },
    { key: 'notInvoiced',    label: 'Not Invoiced',    icon: null }
  ];

  const CLIENT_PAGE  = 50;

  return Controller.extend('spendlens.app.controller.POMonitor', {

    onInit() {
      this._allRows    = [];
      this._activeTab  = 'all';
      this._sortField  = 'PurchaseOrderDate';
      this._sortDesc   = true;
      this._search     = '';
      this._loading    = false;
      this._pendingRefresh = false;
      this._page       = 1;
      this._pageSize   = CLIENT_PAGE;
      this._detailEscHandler = null;

      const router = this.getOwnerComponent().getRouter();
      router.getRoute('pomonitor').attachPatternMatched(this._onMatched, this);
      sap.ui.getCore().getEventBus().subscribe('spendlens', 'filtersChanged', this._onFiltersChanged, this);
    },

    onExit() {
      sap.ui.getCore().getEventBus().unsubscribe('spendlens', 'filtersChanged', this._onFiltersChanged, this);
      this._closeDetail();
    },

    _onFiltersChanged() {
      this._page = 1;
      if (this._loading) {
        this._pendingRefresh = true;
      } else if (document.getElementById('sl-pomonitor')) {
        this._load();
      }
    },

    _clearDrillFilter() {
      this._drillFilter = null;
      this._page = 1;
      this._renderShell();
      this._load();
    },

    async _onMatched(evt) {
      const query = evt.getParameter('arguments')?.['?query'] || {};
      this._page = 1;
      if (query.tab) this._activeTab = query.tab;
      if (query.dim && query.val) {
        this._drillFilter = { dim: query.dim, val: query.val };
      } else {
        this._drillFilter = null;
      }
      this._autoOpenPO = query.po || null;
      if (query.search) this._search = query.search.toLowerCase().trim();
      await this._ensureDom();
      this._renderShell();
      this._load();
    },

    _ensureDom() {
      return new Promise(resolve => {
        const check = () => { document.getElementById('sl-pomonitor') ? resolve() : setTimeout(check, 60); };
        check();
      });
    },

    _state() { return this.getOwnerComponent().getModel('state'); },

    // ── Shell ─────────────────────────────────────────────────────────────────

    _renderShell() {
      const el = document.getElementById('sl-pomonitor');
      if (!el) return;
      el.setAttribute('data-sl-po', '');
      el.__ctrl = this;
      DeepLinks.preload();

      const tabHtml = TABS.map(t => `
        <button class="sl-dim-btn${t.key === this._activeTab ? ' active' : ''}"
          data-tab="${t.key}" aria-pressed="${t.key === this._activeTab}"
          onclick="document.querySelector('[data-sl-po]').__ctrl._onTabClick('${t.key}')">
          ${t.label} <span class="sl-tab-count ${t.icon || ''}" id="sl-po-count-${t.key}" style="display:none">0</span>
        </button>`).join('');

      el.innerHTML = `
        <div class="sl-page-header">
          <div>
            <h1 class="sl-page-title">PO Monitor ${Lineage.infoBtn('poMonitor')}</h1>
            <p class="sl-page-subtitle" id="sl-po-period">
              ${this._drillFilter ? `<a style="font-size:11px;cursor:pointer;color:var(--sl-brand)" onclick="document.querySelector('[data-sl-po]').__ctrl._clearDrillFilter()" title="Remove drill filter">✕ Clear drill filter</a>` : ''}
            </p>
          </div>
          <div style="display:flex;gap:8px;align-items:center">
            <input type="search" id="sl-po-search" placeholder="Search PO# or Supplier…"
              style="height:34px;padding:0 10px;border:1px solid var(--sl-border);border-radius:4px;font-size:13px;width:220px"
              aria-label="Search purchase orders" value="${this._search || ''}"
              oninput="document.querySelector('[data-sl-po]').__ctrl._onSearch(this.value)"/>
            <button class="sl-btn sl-btn-ghost" aria-label="Print / Export PDF"
              onclick="window.print()">⎙ Print</button>
            <button class="sl-btn sl-btn-ghost" aria-label="Export CSV"
              onclick="document.querySelector('[data-sl-po]').__ctrl._export()">⬇ Export CSV</button>
            <button class="sl-btn sl-btn-ghost" onclick="document.querySelector('.sl-audit-card')?.scrollIntoView({behavior:'smooth',block:'start'})" aria-label="Jump to data source">ⓘ Data Source</button>
          </div>
        </div>
        <div class="sl-dim-buttons" role="tablist" aria-label="Filter purchase orders">${tabHtml}</div>
        <div id="sl-po-table-wrap"></div>
        ${Lineage.auditCard('poMonitor')}`;

      const s = this._state();
      const pEl = document.getElementById('sl-po-period');
      if (!pEl) return;
      const drillSuffix = this._drillFilter
        ? ` · ${this._drillFilter.dim}: ${Labels.display(this._drillFilter.dim, this._drillFilter.val)}`
        : '';
      pEl.textContent = `${s.getProperty('/dateFrom')} – ${s.getProperty('/dateTo')}${drillSuffix}`;
    },

    _onTabClick(tab) {
      this._activeTab = tab;
      this._page = 1;
      document.querySelectorAll('[data-tab]').forEach(b => {
        const isActive = b.dataset.tab === tab;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-pressed', String(isActive));
      });
      this._renderTable();
    },

    _onSearch(val) {
      this._search = (val || '').toLowerCase().trim();
      this._page = 1;
      this._renderTable();
    },

    // ── Sort ──────────────────────────────────────────────────────────────────

    _onSortClick(field) {
      if (this._sortField === field) {
        this._sortDesc = !this._sortDesc;
      } else {
        this._sortField = field;
        this._sortDesc  = true;
      }
      this._page = 1;
      this._sortRows();
      this._renderTable();
    },

    _sortRows() {
      const f = this._sortField;
      const d = this._sortDesc ? -1 : 1;
      this._allRows.sort((a, b) => {
        const av = a[f] ?? '';
        const bv = b[f] ?? '';
        if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * d;
        return String(av).localeCompare(String(bv), undefined, { numeric: true }) * d;
      });
    },

    // ── Pagination ────────────────────────────────────────────────────────────

    _onPageClick(page) {
      this._page = page;
      this._renderTable();
      // Scroll table into view
      const wrap = document.getElementById('sl-po-table-wrap');
      if (wrap) wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },

    _onPageSizeChange(size) {
      this._pageSize = size;
      this._page = 1;
      this._renderTable();
    },

    // ── Load ──────────────────────────────────────────────────────────────────

    async _load() {
      if (this._loading) return;
      this._loading = true;
      this._pendingRefresh = false;

      const tableWrap = document.getElementById('sl-po-table-wrap');
      if (tableWrap) tableWrap.innerHTML = '<div class="sl-empty" style="padding:24px"><div class="sl-empty-icon">⏳</div><div>Loading purchase orders…</div></div>';

      const s  = this._state();
      const af = s.getProperty('/activeFilters') || {};

      const dateFrom  = s.getProperty('/dateFrom');
      const dateTo    = s.getProperty('/dateTo');
      const dateField = s.getProperty('/dateField') || 'CreationDate';

      const filterObj = {};
      Object.entries(af).forEach(([k, v]) => { if (Array.isArray(v) && v.length) filterObj[k] = v; });
      if (this._drillFilter) filterObj[this._drillFilter.dim] = [this._drillFilter.val];
      const filters = Object.keys(filterObj).length ? JSON.stringify(filterObj) : '';

      try {
        const rows = await Api.poMonitorRows({ dateFrom, dateTo, dateField, filters });

        this._allRows = rows.map(r => ({
          ...r,
          _badge: Fmt.poStatusBadge({
            PurchasingProcessingStatus:     r.PurchasingProcessingStatus,
            ReleaseIsNotCompleted:          r.ReleaseIsNotCompleted,
            IsCompletelyDelivered:          r._isCompletelyDelivered,
            IsFinallyInvoiced:              r._isFinallyInvoiced,
            GoodsReceiptLatestCreationDate: r._grlcDate
          })
        }));
        this._sortRows();
        this._updateTabCounts();
        this._renderTable();
        if (this._autoOpenPO) {
          const po = this._autoOpenPO;
          this._autoOpenPO = null;
          const rowData = this._allRows.find(r => r.PurchaseOrder === po);
          this._openDetail(po, rowData);
        }
      } catch (e) {
        console.error('PO Monitor load failed', e);
        if (tableWrap) tableWrap.innerHTML = `<div class="sl-empty"><div class="sl-empty-icon">⚠</div><div class="sl-empty-title">Load failed</div><div>${this._esc(e.message)}</div></div>`;
      } finally {
        this._loading = false;
        if (this._pendingRefresh) {
          this._pendingRefresh = false;
          this._load();
        }
      }
    },

    _updateTabCounts() {
      const counts = {
        all:            this._allRows.length,
        overdue:        this._allRows.filter(r => r._isOverdue).length,
        pendingRelease: this._allRows.filter(r => r.ReleaseIsNotCompleted).length,
        unacknowledged: this._allRows.filter(r => r._isUnack).length,
        blocked:        this._allRows.filter(r => r.PurchasingProcessingStatus === 'B').length,
        notInvoiced:    this._allRows.filter(r => !r._isFinallyInvoiced).length
      };
      TABS.forEach(t => {
        const badge = document.getElementById(`sl-po-count-${t.key}`);
        if (!badge) return;
        badge.textContent = counts[t.key];
        badge.style.display = counts[t.key] > 0 ? 'inline-flex' : 'none';
        if (t.key === 'overdue' || t.key === 'blocked') badge.className = 'sl-tab-count error';
        else if (t.key === 'pendingRelease')            badge.className = 'sl-tab-count warning';
        else                                            badge.className = 'sl-tab-count';
      });
    },

    // ── Table render ──────────────────────────────────────────────────────────

    _renderTable() {
      const wrap = document.getElementById('sl-po-table-wrap');
      if (!wrap) return;

      const filtered   = POMonitorUtils.filterRows(this._allRows, this._activeTab, this._search);
      const total      = filtered.length;
      const totalPages = Math.max(1, Math.ceil(total / this._pageSize));
      this._page       = Math.min(Math.max(1, this._page), totalPages);
      const start      = (this._page - 1) * this._pageSize;
      const pageRows   = filtered.slice(start, start + this._pageSize);

      if (!total) {
        wrap.innerHTML = '<div class="sl-empty" style="padding:40px"><div class="sl-empty-icon">📋</div><div class="sl-empty-title">No purchase orders found</div><div style="color:var(--sl-text-muted)">Adjust filters or date range to see results.</div></div>';
        return;
      }

      // Helper: sortable <th>
      const ctrl = this;
      function th(label, field, opts) {
        opts = opts || {};
        if (opts.noSort || !field) {
          const titleAttr = opts.title ? ` title="${opts.title}"` : '';
          return `<th${titleAttr}>${label}</th>`;
        }
        const isActive = ctrl._sortField === field;
        const dir      = isActive ? (ctrl._sortDesc ? 'desc' : 'asc') : '';
        const arrow    = dir === 'desc' ? ' ↓' : dir === 'asc' ? ' ↑' : '';
        const cls      = `sl-sortable${dir ? ' sl-sort-' + dir : ''}`;
        const titleAttr = opts.title ? ` title="${opts.title}"` : '';
        return `<th class="${cls}"${titleAttr}
          onclick="document.querySelector('[data-sl-po]').__ctrl._onSortClick('${field}')">${label}${arrow}</th>`;
      }

      const esc = s => this._esc(s);
      const rowsHtml = pageRows.map(r => `
        <tr class="sl-po-row" title="Click to view line items"
          onclick="document.querySelector('[data-sl-po]').__ctrl._onRowClick(event,'${r.PurchaseOrder}')">
          <td title="Description: ${esc(r._description || 'none')}${r._requestors ? ' | Requestor: ' + esc(r._requestors) : ''}">
            <strong>${r.PurchaseOrder}</strong>
            ${r._description ? `<div class="sl-po-desc">${esc(r._description)}</div>` : ''}
            ${r._requestors && r._requestors !== r.CreatedByUser ? `<div class="sl-po-desc" style="font-size:10px">↩ ${esc(r._requestors)}</div>` : ''}
          </td>
          <td class="sl-po-link-cell" onclick="event.stopPropagation()">${DeepLinks.poLinkIconSync(r.PurchaseOrder)}</td>
          <td>${Fmt.date(r.PurchaseOrderDate || r.CreationDate)}</td>
          <td title="${esc(r.Supplier)}" onclick="event.stopPropagation()">
            ${r.Supplier ? `<span class="sl-sup-link" onclick="window.sl_navTo('suppliers?supplierId=${encodeURIComponent(r.Supplier)}')" title="View ${esc(r._supplierName || r.Supplier)} in Suppliers" style="cursor:pointer;color:var(--sl-brand)">
              ${r._supplierName ? `<span style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:160px">${esc(r._supplierName)}</span><span style="font-size:10px;color:var(--sl-text-muted)">${esc(r.Supplier)}</span>` : esc(r.Supplier)}
            </span>` : '—'}
          </td>
          <td>${Labels.displayEscaped('CompanyCode', r.CompanyCode)}</td>
          <td>${r._plants || '—'}</td>
          <td>${r._materialGroups || '—'}</td>
          <td class="sl-amount">${Fmt.compact(r._netAmount, r._currency)}</td>
          <td>${r._currency || '—'}</td>
          <td>${Fmt.paymentTerms(r.NetPaymentDays)}</td>
          <td><span class="sl-badge ${r._badge.cls}">${r._badge.text}</span></td>
          <td>${r._grlcDate ? Fmt.date(r._grlcDate) : '—'}</td>
          <td title="${esc(r.CreatedByUser)}">${esc(r.CreatedByUser) || '—'}</td>
        </tr>`).join('');

      const filteredTotal = filtered.reduce((s, r) => s + (r._netAmount || 0), 0);
      const filteredCur   = filtered[0]?._currency || '';
      const ftd = 'padding:8px 14px;border-top:2px solid var(--sl-border);background:var(--sl-bg)';
      const footerHtml = filteredTotal > 0 ? `
        <tfoot>
          <tr>
            <td colspan="7" style="${ftd};font-size:12px;color:var(--sl-text-muted)">
              ${total} POs${total !== this._allRows.length ? ` (filtered from ${this._allRows.length})` : ''}
            </td>
            <td class="sl-amount" style="${ftd};font-weight:600">${Fmt.compact(filteredTotal, filteredCur)}</td>
            <td colspan="5" style="${ftd}"></td>
          </tr>
        </tfoot>` : '';

      wrap.innerHTML = `
        <div class="sl-table-wrap">
          <table class="sl-table" aria-label="Purchase orders — ${total} rows">
            <thead>
              <tr>
                ${th('PO Number', 'PurchaseOrder', { title: 'Description from first line item' })}
                ${th('', null, { noSort: true })}
                ${th('PO Date', 'PurchaseOrderDate')}
                ${th('Supplier', '_supplierName')}
                ${th('Co. Code', 'CompanyCode')}
                ${th('Plant', null, { noSort: true, title: 'Empty for service/blanket POs' })}
                ${th('Material Group', null, { noSort: true })}
                ${th('Net Amount', '_netAmount')}
                ${th('Currency', null, { noSort: true })}
                ${th('Pmt Terms', 'NetPaymentDays')}
                ${th('Status', null, { noSort: true })}
                ${th('GR Deadline', '_grlcDate', { title: 'Latest goods receipt deadline across all items' })}
                ${th('Created By', 'CreatedByUser')}
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
            ${footerHtml}
          </table>
        </div>
        ${this._renderPagination(total, totalPages)}`;
    },

    _renderPagination(total, totalPages) {
      const cur  = this._page;
      const PAGE = this._pageSize;
      const from = (cur - 1) * PAGE + 1;
      const to   = Math.min(cur * PAGE, total);

      if (totalPages <= 1) {
        return `<div class="sl-pagination-bar"><span>${total} purchase orders</span></div>`;
      }

      const pages = [];
      pages.push(1);
      if (cur > 3) pages.push('…');
      for (let i = Math.max(2, cur - 1); i <= Math.min(totalPages - 1, cur + 1); i++) pages.push(i);
      if (cur < totalPages - 2) pages.push('…');
      if (totalPages > 1) pages.push(totalPages);

      const pageButtons = pages.map(p => {
        if (p === '…') return `<span class="sl-page-ellipsis">…</span>`;
        return `<button class="sl-page-btn${p === cur ? ' active' : ''}"
          onclick="document.querySelector('[data-sl-po]').__ctrl._onPageClick(${p})">${p}</button>`;
      }).join('');

      const pageSizeOpts = [25, 50, 100, 200].map(n =>
        `<option value="${n}"${n === this._pageSize ? ' selected' : ''}>${n}</option>`).join('');

      return `
        <div class="sl-pagination-bar">
          <button class="sl-page-btn" ${cur <= 1 ? 'disabled' : ''}
            onclick="document.querySelector('[data-sl-po]').__ctrl._onPageClick(${cur - 1})">←</button>
          ${pageButtons}
          <button class="sl-page-btn" ${cur >= totalPages ? 'disabled' : ''}
            onclick="document.querySelector('[data-sl-po]').__ctrl._onPageClick(${cur + 1})">→</button>
          <span class="sl-page-info">Showing ${from}–${to} of ${total}</span>
          <label class="sl-page-size-label" style="margin-left:auto;display:flex;align-items:center;gap:4px;font-size:12px;color:var(--sl-text-muted)">
            Per page:
            <select class="sl-page-size-sel"
              onchange="document.querySelector('[data-sl-po]').__ctrl._onPageSizeChange(+this.value)"
              style="height:26px;padding:0 4px;border:1px solid var(--sl-border);border-radius:4px;font-size:12px;background:var(--sl-bg)">
              ${pageSizeOpts}
            </select>
          </label>
        </div>`;
    },

    // ── PO Detail panel ──────────────────────────────────────────────────────

    _onRowClick(event, poNumber) {
      if (event.target.closest('.sl-sup-link, .sl-po-link-cell, a, button')) return;
      const rowData = this._allRows.find(r => r.PurchaseOrder === poNumber);
      this._openDetail(poNumber, rowData);
    },

    _openDetail(poNumber, rowData) {
      this._closeDetail();

      const overlay = document.createElement('div');
      overlay.id = 'sl-po-detail-overlay';
      overlay.className = 'sl-po-detail-overlay';
      overlay.setAttribute('aria-hidden', 'true');
      overlay.onclick = () => this._closeDetail();
      document.body.appendChild(overlay);
      this._detailOverlay = overlay;

      const panel = document.createElement('div');
      panel.id = 'sl-po-detail-panel';
      panel.className = 'sl-po-detail-panel';
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-label', `Purchase Order ${poNumber}`);
      panel.innerHTML =
        this._renderDetailHeader(poNumber, rowData) +
        '<div id="sl-po-detail-body" class="sl-po-detail-body">' +
          '<div class="sl-empty" style="padding:48px 24px"><div class="sl-empty-icon">⏳</div><div>Loading items…</div></div>' +
        '</div>';
      document.body.appendChild(panel);
      this._detailPanel = panel;
      requestAnimationFrame(() => panel.classList.add('open'));

      this._detailEscHandler = e => { if (e.key === 'Escape') this._closeDetail(); };
      document.addEventListener('keydown', this._detailEscHandler);

      this._loadDetailData(poNumber, rowData);
    },

    _closeDetail() {
      const panel   = this._detailPanel;
      const overlay = this._detailOverlay;
      if (panel)   { this._detailPanel = null; panel.classList.remove('open'); setTimeout(() => panel.remove(), 280); }
      if (overlay) { this._detailOverlay = null; overlay.remove(); }
      if (this._detailEscHandler) {
        document.removeEventListener('keydown', this._detailEscHandler);
        this._detailEscHandler = null;
      }
    },

    _renderDetailHeader(poNumber, row) {
      const badge = row?._badge || { cls: 'sl-badge-neutral', text: 'Unknown' };
      const esc = s => this._esc(s);
      return `
        <div class="sl-po-detail-hdr">
          <div style="flex:1;min-width:0">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <strong style="font-size:16px;font-variant-numeric:tabular-nums">${poNumber}</strong>
              ${DeepLinks.poLinkIconSync(poNumber)}
              <span class="sl-badge ${badge.cls}">${badge.text}</span>
            </div>
            <div style="margin-top:4px;font-size:13px;color:var(--sl-text-muted)">
              ${esc(row?._supplierName || row?.Supplier || '—')} · ${Fmt.date(row?.PurchaseOrderDate)} · ${esc(row?._currency || '')}
            </div>
          </div>
          <button class="sl-po-detail-close" aria-label="Close detail panel"
            onclick="document.querySelector('[data-sl-po]').__ctrl._closeDetail()">✕</button>
        </div>`;
    },

    async _loadDetailData(poNumber, rowData) {
      const SELECT_ITEMS = [
        'PurchaseOrder','PurchaseOrderItem','PurchaseOrderItemText','Material','MaterialGroup',
        'Plant','StorageLocation','OrderQuantity','BaseUnit','NetPriceAmount','NetAmount',
        'DocumentCurrency','AccountAssignmentCategory','GoodsReceiptIsExpected',
        'InvoiceIsExpected','IsFinallyInvoiced','IsCompletelyDelivered',
        'GoodsReceiptLatestCreationDate','IsReturnsItem','ProfitCenter'
      ].join(',');
      const SELECT_ACCTS = [
        'PurchaseOrder','PurchaseOrderItem','AccountAssignmentNumber',
        'CostCenter','GLAccount','ProfitCenter','WBSElement','Quantity'
      ].join(',');

      const [itemsResp, acctResp] = await Promise.allSettled([
        Api.purchaseOrderItems({
          $filter:  `PurchaseOrder eq '${poNumber}'`,
          $top:     200,
          $select:  SELECT_ITEMS,
          $orderby: 'PurchaseOrderItem asc'
        }),
        Api.accountAssignments({
          $filter: `PurchaseOrder eq '${poNumber}'`,
          $top:    500,
          $select: SELECT_ACCTS
        })
      ]);

      const items = itemsResp.status === 'fulfilled' ? (itemsResp.value?.value ?? []) : [];
      const accts = acctResp.status  === 'fulfilled' ? (acctResp.value?.value  ?? []) : [];

      if (itemsResp.status === 'rejected') {
        console.error('PO items load failed', itemsResp.reason);
      }

      const body = document.getElementById('sl-po-detail-body');
      if (body) body.innerHTML = this._renderDetailBody(rowData, items, accts);
    },

    _renderDetailBody(row, items, accts) {
      const esc = s => this._esc(s);

      // Account assignments by item number
      const acctMap = {};
      for (const a of accts) {
        const k = a.PurchaseOrderItem;
        (acctMap[k] = acctMap[k] || []).push(a);
      }

      // Supplier address
      const addr = row?._SupplierAddress;
      const addrHtml = addr ? (() => {
        const parts = [
          addr.StreetName,
          [addr.PostalCode, addr.CityName].filter(Boolean).join(' '),
          addr.Country
        ].filter(Boolean).map(esc).join(', ');
        return parts ? `<div class="sl-po-detail-addr">${parts}</div>` : '';
      })() : '';

      // Cash discount display
      const discount = row?.CashDiscount1Percent > 0
        ? `${row.CashDiscount1Percent}% in ${row.CashDiscount1Days}d`
        : '—';
      const downPayment = row?.DownPaymentAmount > 0
        ? Fmt.compact(row.DownPaymentAmount, row?._currency)
        : null;

      const headerSection = `
        <section class="sl-po-detail-section">
          <div class="sl-po-detail-section-title">PO Header</div>
          <div class="sl-po-detail-grid">
            <div class="sl-po-detail-kv"><span>Net Amount</span><strong>${Fmt.compact(row?._netAmount, row?._currency)}</strong></div>
            <div class="sl-po-detail-kv"><span>Payment Terms</span><strong>${Fmt.paymentTerms(row?.NetPaymentDays)}</strong></div>
            <div class="sl-po-detail-kv"><span>Company Code</span><strong>${Labels.displayEscaped('CompanyCode', row?.CompanyCode)}</strong></div>
            <div class="sl-po-detail-kv"><span>Purch. Org</span><strong>${Labels.displayEscaped('PurchasingOrganization', row?.PurchasingOrganization)}</strong></div>
            <div class="sl-po-detail-kv"><span>Purch. Group</span><strong>${Labels.displayEscaped('PurchasingGroup', row?.PurchasingGroup)}</strong></div>
            <div class="sl-po-detail-kv"><span>PO Type</span><strong>${row?.PurchaseOrderType || '—'}</strong></div>
            <div class="sl-po-detail-kv"><span>GR Deadline</span><strong>${row?._grlcDate ? Fmt.date(row._grlcDate) : '—'}</strong></div>
            <div class="sl-po-detail-kv"><span>Cash Discount</span><strong>${discount}</strong></div>
            <div class="sl-po-detail-kv"><span>Created By</span><strong>${esc(row?.CreatedByUser || '—')}</strong></div>
            <div class="sl-po-detail-kv"><span>Created</span><strong>${Fmt.date(row?.CreationDate)}</strong></div>
            ${downPayment ? `<div class="sl-po-detail-kv" style="grid-column:span 2"><span>Down Payment</span><strong>${downPayment}</strong></div>` : ''}
          </div>
          ${addrHtml ? `
            <div class="sl-po-detail-sub">
              <div class="sl-po-detail-sub-label">Supplier Address</div>
              ${addrHtml}
            </div>` : ''}
        </section>`;

      const itemsHtml = items.length ? items.map(item => {
        const itemAccts = acctMap[item.PurchaseOrderItem] || [];
        const acctChips = itemAccts.flatMap(a => {
          const chips = [];
          if (a.CostCenter)   chips.push(`CC ${a.CostCenter}`);
          if (a.GLAccount)    chips.push(`GL ${a.GLAccount}`);
          if (a.WBSElement)   chips.push(`WBS ${a.WBSElement}`);
          if (a.OrderID)      chips.push(`Order ${a.OrderID}`);
          if (a.ProfitCenter) chips.push(`PC ${a.ProfitCenter}`);
          return chips;
        });

        const flags = [];
        if (item.IsFinallyInvoiced)     flags.push(`<span class="sl-item-flag ok">Invoiced</span>`);
        if (item.IsCompletelyDelivered) flags.push(`<span class="sl-item-flag ok">Delivered</span>`);
        if (item.IsReturnsItem)         flags.push(`<span class="sl-item-flag warn">Return</span>`);

        const meta = [];
        if (item.OrderQuantity != null)
          meta.push(`${Fmt.number(item.OrderQuantity, 3).replace(/\.?0+$/, '')} ${item.BaseUnit || ''}`);
        if (item.NetPriceAmount != null)
          meta.push(`${Fmt.compact(item.NetPriceAmount, item.DocumentCurrency)}/${item.BaseUnit || 'unit'}`);
        if (item.Plant)        meta.push(`Plant ${Labels.displayEscaped('Plant', item.Plant)}`);
        if (item.MaterialGroup) meta.push(`MatGr ${item.MaterialGroup}`);
        if (item.AccountAssignmentCategory) {
          const cls = Labels.classifySpend(item.AccountAssignmentCategory);
          meta.push(`Cat ${item.AccountAssignmentCategory}${cls ? ` (${cls})` : ''}`);
        }
        if (item.GoodsReceiptLatestCreationDate)
          meta.push(`GR by ${Fmt.date(item.GoodsReceiptLatestCreationDate)}`);

        return `
          <div class="sl-po-item-card">
            <div class="sl-po-item-row">
              <span class="sl-po-item-num">${item.PurchaseOrderItem}</span>
              <span class="sl-po-item-text">${esc(item.PurchaseOrderItemText || item.Material || '—')}</span>
              <span class="sl-po-item-amount">${Fmt.compact(item.NetAmount, item.DocumentCurrency)}</span>
            </div>
            ${item.Material && item.PurchaseOrderItemText ? `<div class="sl-po-item-mat">${esc(item.Material)}</div>` : ''}
            ${meta.length ? `<div class="sl-po-item-meta">${meta.join(' · ')}</div>` : ''}
            ${flags.length ? `<div class="sl-po-item-flags">${flags.join('')}</div>` : ''}
            ${acctChips.length ? `<div class="sl-po-item-acct">${acctChips.map(c => `<span class="sl-acct-chip">${c}</span>`).join('')}</div>` : ''}
          </div>`;
      }).join('') :
        '<div style="padding:20px;text-align:center;color:var(--sl-text-muted);font-size:13px">No line items found</div>';

      const itemsSection = `
        <section class="sl-po-detail-section" style="border-bottom:none">
          <div class="sl-po-detail-section-title">
            Line Items
            <span class="sl-po-item-count">${items.length}</span>
          </div>
          <div class="sl-po-items-list">${itemsHtml}</div>
        </section>`;

      return headerSection + itemsSection;
    },

    // ── Export ────────────────────────────────────────────────────────────────

    _esc(s) {
      return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    },

    async _export() {
      const s = this._state();
      try {
        const af = { ...(s.getProperty('/activeFilters') || {}) };
        if (this._drillFilter) af[this._drillFilter.dim] = [this._drillFilter.val];
        const csv = await Api.exportPOItems({
          dateFrom:  s.getProperty('/dateFrom'),
          dateTo:    s.getProperty('/dateTo'),
          dateField: s.getProperty('/dateField'),
          filters:   FilterUtils.buildFilters(af),
          maxRows:   10000
        });
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url  = URL.createObjectURL(blob);
        const a    = document.createElement('a');
        a.href = url; a.download = `ASAPIO_SpendLens_POMonitor_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch (e) {
        console.error('Export failed', e);
      }
    }
  });
});
