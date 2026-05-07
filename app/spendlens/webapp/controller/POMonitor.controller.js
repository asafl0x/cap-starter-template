sap.ui.define([
  'sap/ui/core/mvc/Controller',
  'spendlens/app/lib/ApiClient',
  'spendlens/app/lib/Formatters',
  'spendlens/app/lib/DataLineage',
  'spendlens/app/lib/DeepLinks',
  'spendlens/app/lib/FilterUtils',
  'spendlens/app/lib/POMonitorUtils'
], function (Controller, Api, Fmt, Lineage, DeepLinks, FilterUtils, POMonitorUtils) {
  'use strict';

  const TABS = [
    { key: 'all',            label: 'All POs',         icon: null },
    { key: 'overdue',        label: 'Overdue',         icon: 'error' },
    { key: 'pendingRelease', label: 'Pending Release', icon: 'warning' },
    { key: 'unacknowledged', label: 'Unacknowledged',  icon: null },
    { key: 'blocked',        label: 'Blocked',         icon: 'error' },
    { key: 'notInvoiced',    label: 'Not Invoiced',    icon: null }
  ];

  const PAGE_SIZE    = 500;
  const CLIENT_PAGE  = 50;

  return Controller.extend('spendlens.app.controller.POMonitor', {

    onInit() {
      this._allRows    = [];
      this._hasMore    = false;
      this._activeTab  = 'all';
      this._sortField  = 'PurchaseOrderDate';
      this._sortDesc   = true;
      this._search     = '';
      this._loading    = false;
      this._pendingRefresh = false;
      this._page       = 1;
      this._pageSize   = CLIENT_PAGE;

      const router = this.getOwnerComponent().getRouter();
      router.getRoute('pomonitor').attachPatternMatched(this._onMatched, this);
      sap.ui.getCore().getEventBus().subscribe('spendlens', 'filtersChanged', this._onFiltersChanged, this);
    },

    onExit() {
      sap.ui.getCore().getEventBus().unsubscribe('spendlens', 'filtersChanged', this._onFiltersChanged, this);
    },

    _onFiltersChanged() {
      this._skip = 0;
      this._page = 1;
      if (this._loading) {
        this._pendingRefresh = true;
      } else if (document.getElementById('sl-pomonitor')) {
        this._load();
      }
    },

    async _onMatched(evt) {
      const query = evt.getParameter('arguments')?.['?query'] || {};
      this._skip = 0;
      this._page = 1;
      if (query.tab) this._activeTab = query.tab;
      if (query.dim && query.val) {
        this._drillFilter = { dim: query.dim, val: query.val };
      } else {
        this._drillFilter = null;
      }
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
            <p class="sl-page-subtitle" id="sl-po-period"></p>
          </div>
          <div style="display:flex;gap:8px;align-items:center">
            <input type="search" id="sl-po-search" placeholder="Search PO# or Supplier…"
              style="height:34px;padding:0 10px;border:1px solid var(--sl-border);border-radius:4px;font-size:13px;width:220px"
              aria-label="Search purchase orders"
              oninput="document.querySelector('[data-sl-po]').__ctrl._onSearch(this.value)"/>
            <button class="sl-btn sl-btn-ghost" aria-label="Print / Export PDF"
              onclick="window.print()">⎙ Print</button>
            <button class="sl-btn sl-btn-ghost" aria-label="Export CSV"
              onclick="document.querySelector('[data-sl-po]').__ctrl._export()">⬇ Export CSV</button>
          </div>
        </div>
        <div class="sl-dim-buttons" role="tablist" aria-label="Filter purchase orders">${tabHtml}</div>
        <div id="sl-po-table-wrap"></div>
        ${Lineage.auditCard('poMonitor')}`;

      const s = this._state();
      const pEl = document.getElementById('sl-po-period');
      if (pEl) pEl.textContent = `${s.getProperty('/dateFrom')} – ${s.getProperty('/dateTo')}`;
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

    // ── Load ──────────────────────────────────────────────────────────────────

    _loadMore() {
      this._skip = (this._skip || 0) + PAGE_SIZE;
      this._load();
    },

    async _fetchItemsForPOs(poNumbers, baseItemFilter) {
      const CHUNK = 200;
      const chunks = [];
      for (let i = 0; i < poNumbers.length; i += CHUNK) chunks.push(poNumbers.slice(i, i + CHUNK));
      const results = await Promise.all(chunks.map(chunk =>
        Api.purchaseOrderItems({
          $filter: FilterUtils.buildItemFilter(chunk, baseItemFilter) || undefined,
          $select: 'PurchaseOrder,PurchaseOrderItem,Plant,MaterialGroup,NetAmount,DocumentCurrency,IsCompletelyDelivered,IsFinallyInvoiced,IsOrderAcknRqd,GoodsReceiptLatestCreationDate,InvoiceIsExpected,PurchaseOrderItemText'
        })
      ));
      return results.flatMap(r => r?.value ?? []);
    },

    async _load() {
      if (this._loading) return;
      this._loading = true;
      this._pendingRefresh = false;
      if (!this._skip) this._skip = 0;

      const tableWrap = document.getElementById('sl-po-table-wrap');
      if (tableWrap) tableWrap.innerHTML = '<div class="sl-empty" style="padding:24px"><div class="sl-empty-icon">⏳</div><div>Loading purchase orders…</div></div>';

      const s  = this._state();
      const af = s.getProperty('/activeFilters') || {};

      const dateFrom  = s.getProperty('/dateFrom');
      const dateTo    = s.getProperty('/dateTo');
      const dateField = s.getProperty('/dateField') || 'CreationDate';

      const { headerFilter, itemFilter } = FilterUtils.buildPOFilters({
        dateFrom, dateTo, dateField,
        activeFilters: af,
        drillFilter:   this._drillFilter
      });

      try {
        const headerRes = await Api.purchaseOrders({
          $filter:  headerFilter || undefined,
          $top:     PAGE_SIZE,
          $skip:    this._skip || 0,
          $orderby: `${this._sortField} desc`,
          $select:  'PurchaseOrder,PurchaseOrderType,CompanyCode,PurchasingOrganization,PurchasingGroup,Supplier,DocumentCurrency,PurchasingProcessingStatus,ReleaseIsNotCompleted,PurchaseOrderDate,CreationDate,LastChangeDateTime,CreatedByUser,NetPaymentDays'
        });

        const headers = headerRes?.value ?? [];
        const poNums  = headers.map(h => h.PurchaseOrder).filter(Boolean);
        const items   = poNums.length ? await this._fetchItemsForPOs(poNums, itemFilter) : [];
        const today   = new Date().toISOString().split('T')[0];
        this._hasMore = headers.length >= PAGE_SIZE;

        const poItems   = POMonitorUtils.aggregateItems(items);
        const newRows   = POMonitorUtils.mergeRows(headers, poItems, today).map(r => ({
          ...r,
          _badge: Fmt.poStatusBadge({
            ReleaseIsNotCompleted:          r.ReleaseIsNotCompleted,
            IsCompletelyDelivered:          r._isCompletelyDelivered,
            IsFinallyInvoiced:              r._isFinallyInvoiced,
            GoodsReceiptLatestCreationDate: r._grlcDate
          })
        }));

        this._allRows = this._skip > 0 ? [...this._allRows, ...newRows] : newRows;
        this._sortRows();
        this._updateTabCounts();
        this._renderTable();
      } catch (e) {
        console.error('PO Monitor load failed', e);
        if (tableWrap) tableWrap.innerHTML = `<div class="sl-empty"><div class="sl-empty-icon">⚠</div><div class="sl-empty-title">Load failed</div><div>${e.message}</div></div>`;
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

      const rowsHtml = pageRows.map(r => `
        <tr>
          <td title="Description: ${r._description || 'none'}">
            <strong>${r.PurchaseOrder}</strong>
            ${r._description ? `<div class="sl-po-desc">${r._description}</div>` : ''}
          </td>
          <td class="sl-po-link-cell">${DeepLinks.poLinkIconSync(r.PurchaseOrder)}</td>
          <td>${Fmt.date(r.PurchaseOrderDate || r.CreationDate)}</td>
          <td title="${r.Supplier}">
            ${r._supplierName ? `<div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:160px">${r._supplierName}</div><div style="font-size:10px;color:var(--sl-text-muted)">${r.Supplier}</div>` : (r.Supplier || '—')}
          </td>
          <td>${r.CompanyCode || '—'}</td>
          <td>${r._plants || '—'}</td>
          <td>${r._materialGroups || '—'}</td>
          <td class="sl-amount">${Fmt.compact(r._netAmount, r._currency)}</td>
          <td>${r._currency || '—'}</td>
          <td>${Fmt.paymentTerms(r.NetPaymentDays)}</td>
          <td><span class="sl-badge ${r._badge.cls}">${r._badge.text}</span></td>
          <td>${r._grlcDate ? Fmt.date(r._grlcDate) : '—'}</td>
          <td title="${r.CreatedByUser}">${r.CreatedByUser || '—'}</td>
        </tr>`).join('');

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
                ${th('GR Deadline', '_grlcDate')}
                ${th('Created By', 'CreatedByUser')}
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
        ${this._renderPagination(total, totalPages)}`;
    },

    _renderPagination(total, totalPages) {
      const cur  = this._page;
      const PAGE = this._pageSize;
      const from = (cur - 1) * PAGE + 1;
      const to   = Math.min(cur * PAGE, total);

      const loadMoreBtn = this._hasMore
        ? `<button class="sl-btn sl-btn-ghost sl-btn-sm" onclick="document.querySelector('[data-sl-po]').__ctrl._loadMore()">Load more from S/4…</button>`
        : '';

      if (totalPages <= 1) {
        return `<div class="sl-pagination-bar"><span>${total}${this._hasMore ? '+' : ''} purchase orders</span>${loadMoreBtn}</div>`;
      }

      // Build page number list with ellipsis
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

      return `
        <div class="sl-pagination-bar">
          <button class="sl-page-btn" ${cur <= 1 ? 'disabled' : ''}
            onclick="document.querySelector('[data-sl-po]').__ctrl._onPageClick(${cur - 1})">←</button>
          ${pageButtons}
          <button class="sl-page-btn" ${cur >= totalPages ? 'disabled' : ''}
            onclick="document.querySelector('[data-sl-po]').__ctrl._onPageClick(${cur + 1})">→</button>
          <span class="sl-page-info">Showing ${from}–${to} of ${total}${this._hasMore ? '+' : ''}</span>
          ${loadMoreBtn}
        </div>`;
    },

    // ── Export ────────────────────────────────────────────────────────────────

    async _export() {
      const s = this._state();
      try {
        const csv = await Api.exportPOItems({
          dateFrom:  s.getProperty('/dateFrom'),
          dateTo:    s.getProperty('/dateTo'),
          dateField: s.getProperty('/dateField'),
          filters:   FilterUtils.buildFilters(s.getProperty('/activeFilters')),
          maxRows:   10000
        });
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url  = URL.createObjectURL(blob);
        const a    = document.createElement('a');
        a.href = url; a.download = `SpendLens_POMonitor_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch (e) {
        console.error('Export failed', e);
      }
    }
  });
});
