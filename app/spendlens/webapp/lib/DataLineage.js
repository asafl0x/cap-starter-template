// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
sap.ui.define([], function () {
  'use strict';

  const S4_BASE = '/sap/opu/odata4/sap/api_purchaseorder_2/srvd_a2x/sap/purchaseorder/0001';

  // Lineage registry: one entry per logical data source used in SpendLens visuals.
  const REGISTRY = {
    kpiSummary: {
      title:       'KPI Summary',
      entities:    ['PurchaseOrder', 'PurchaseOrderItem'],
      capFunction: 'SpendService/KpiSummary(dateFrom, dateTo, dateField, filters)',
      aggregation: [
        'PurchaseOrder headers fetched with date range filter',
        'PurchaseOrderItems fetched globally, filtered in-memory to PO set',
        'Sum of NetAmount (total, open, overdue)',
        'Count of POs with ReleaseIsNotCompleted, IsFinallyInvoiced, IsOrderAcknRqd',
        'Overdue: GoodsReceiptLatestCreationDate < today AND NOT IsCompletelyDelivered',
      ],
      s4Endpoints: [
        `GET ${S4_BASE}/PurchaseOrder?$filter={dateRange+scope}&$select=PurchaseOrder,CreationDate,...&$expand=_SupplierAddress($select=OrganizationName1)`,
        `GET ${S4_BASE}/PurchaseOrderItem?$select=PurchaseOrder,NetAmount,GrossAmount,...`,
      ],
      cache: 'Raw data: 24 h (shared per date range, manual Refresh to invalidate)  ·  Results: 5 min (per filter set)',
    },

    spendTrend: {
      title:       'Spend Trend',
      entities:    ['PurchaseOrder', 'PurchaseOrderItem'],
      capFunction: 'SpendService/SpendTrend(dateFrom, dateTo, dateField, groupBy, filters)',
      aggregation: [
        'Months derived from CreationDate / LastChangeDateTime on PO headers',
        'NetAmount summed per month (and optional second groupBy dimension)',
        'Reuses raw data cache — no additional S/4 fetch if same date range',
      ],
      s4Endpoints: [
        `GET ${S4_BASE}/PurchaseOrder?$filter={dateRange+scope}&$select=PurchaseOrder,CreationDate,...`,
        `GET ${S4_BASE}/PurchaseOrderItem?$select=PurchaseOrder,NetAmount,DocumentCurrency,...`,
      ],
      cache: 'Raw data: 24 h (shared per date range, manual Refresh to invalidate)  ·  Results: 5 min (per filter set)',
    },

    topSuppliers: {
      title:       'Top Suppliers',
      entities:    ['PurchaseOrder', 'PurchaseOrderItem'],
      capFunction: 'SpendService/TopSuppliers(dateFrom, dateTo, dateField, top, filters)',
      aggregation: [
        'Supplier names via _SupplierAddress($select=OrganizationName1) expand (inline, no extra call)',
        'NetAmount summed per Supplier account number',
        'Share % = supplier spend / total spend',
        'Sorted descending by netAmount',
      ],
      s4Endpoints: [
        `GET ${S4_BASE}/PurchaseOrder?$filter={dateRange+scope}&$expand=_SupplierAddress($select=OrganizationName1)&$select=PurchaseOrder,Supplier,...`,
        `GET ${S4_BASE}/PurchaseOrderItem?$select=PurchaseOrder,NetAmount,...`,
      ],
      cache: 'Raw data: 24 h (shared per date range, manual Refresh to invalidate)  ·  Results: 5 min (per filter set)',
    },

    spendByDimension: {
      title:       'Spend by Dimension',
      entities:    ['PurchaseOrder', 'PurchaseOrderItem'],
      capFunction: 'SpendService/SpendByDimension(dimension, dateFrom, dateTo, dateField, filters)',
      aggregation: [
        'Dimension can be: CompanyCode, PurchasingOrganization, PurchasingGroup, Supplier, PurchaseOrderType (header-level) or Plant, MaterialGroup, RequisitionerName (item-level) or CapExOpEx (virtual, from AccountAssignmentCategory)',
        'Header-level dims: PO→dim lookup, NetAmount aggregated per dim value',
        'Item-level dims: aggregated directly from item fields',
        'Top 50 values by netAmount returned',
      ],
      s4Endpoints: [
        `GET ${S4_BASE}/PurchaseOrder?$filter={dateRange+scope}&$select=PurchaseOrder,{dim},...`,
        `GET ${S4_BASE}/PurchaseOrderItem?$select=PurchaseOrder,NetAmount,{dim},...`,
      ],
      cache: 'Raw data: 24 h (shared per date range, manual Refresh to invalidate)  ·  Results: 5 min (per filter set)',
    },

    filterValues: {
      title:       'Filter Dropdown Values',
      entities:    ['PurchaseOrder', 'PurchaseOrderItem'],
      capFunction: 'SpendService/FilterValues(dateFrom, dateTo, dateField)',
      aggregation: [
        'Date range is the leading filter — all other filter values derived from POs in range',
        'Supplier names from _SupplierAddress expand (same header fetch)',
        'Requestors from RequisitionerName field on PurchaseOrderItem',
        'Plants and MaterialGroups from items scoped to PO set',
      ],
      s4Endpoints: [
        `GET ${S4_BASE}/PurchaseOrder?$filter={dateRange+scope}&$expand=_SupplierAddress($select=OrganizationName1)&$select=PurchaseOrder,CompanyCode,...`,
        `GET ${S4_BASE}/PurchaseOrderItem?$select=PurchaseOrder,Plant,MaterialGroup,RequisitionerName`,
      ],
      cache: 'Raw data: 24 h (shared, manual Refresh to invalidate)  ·  Results: 5 min',
    },

    poList: {
      title:       'PO Item List',
      entities:    ['PurchaseOrderItem'],
      capFunction: 'SpendService/PurchaseOrderItems (entity passthrough)',
      aggregation: [
        'Direct CAP passthrough — $filter, $top, $skip, $orderby forwarded to S/4',
        'No in-memory aggregation; S/4HANA processes the query',
        'Pagination: 100 rows per page',
      ],
      s4Endpoints: [
        `GET ${S4_BASE}/PurchaseOrderItem?$filter={activeFilters}&$top=100&$skip={n}&$select=...`,
      ],
      cache: 'Not cached — live passthrough',
    },

    poMonitor: {
      title:       'PO Monitor',
      entities:    ['PurchaseOrder', 'PurchaseOrderItem'],
      capFunction: 'SpendService/POMonitorRows(dateFrom, dateTo, dateField, filters)',
      aggregation: [
        'Uses shared rawDataCache (same data as KPI / Analytics) — no additional S/4 calls',
        'PO headers filtered by date range + active dimensions in-memory',
        'Item data aggregated per PO: sum NetAmount, collect Plants/MaterialGroups/Requestors, derive status flags',
        'Overdue: GoodsReceiptLatestCreationDate < today AND NOT IsCompletelyDelivered',
        'Pending Release: ReleaseIsNotCompleted = true on PO header',
        'Unacknowledged: IsOrderAcknRqd = true on any item',
        'Client-side sort and pagination applied after full result set is loaded',
      ],
      s4Endpoints: [
        `GET ${S4_BASE}/PurchaseOrder?$filter={dateRange+scope}&$select=PurchaseOrder,Supplier,CompanyCode,...&$expand=_SupplierAddress(...)`,
        `GET ${S4_BASE}/PurchaseOrderItem?$select=PurchaseOrder,NetAmount,Plant,IsCompletelyDelivered,...`,
      ],
      cache: 'Raw data: 24 h (shared with KPI/Analytics, manual Refresh to invalidate)',
    },
  };

  let _popover = null;

  function _getPopover() {
    if (!_popover) {
      _popover = document.createElement('div');
      _popover.id = 'sl-lineage-popover';
      _popover.setAttribute('role', 'tooltip');
      document.body.appendChild(_popover);
      document.addEventListener('click', e => {
        if (_popover && !_popover.contains(e.target) && !e.target.closest('.sl-lineage-btn')) {
          _popover.style.display = 'none';
        }
      });
    }
    return _popover;
  }

  function show(key, triggerEl) {
    const entry = REGISTRY[key];
    if (!entry) return;
    const pop = _getPopover();

    pop.innerHTML = `
      <div class="sl-lineage-header">
        <span class="sl-lineage-title">${entry.title}</span>
        <button class="sl-lineage-close" onclick="document.getElementById('sl-lineage-popover').style.display='none'" aria-label="Close">×</button>
      </div>
      <table class="sl-lineage-table">
        <tr><th>Entities</th><td>${entry.entities.join(', ')}</td></tr>
        <tr><th>CAP Function</th><td><code>${entry.capFunction}</code></td></tr>
        <tr>
          <th>Aggregation</th>
          <td><ul>${entry.aggregation.map(a => `<li>${a}</li>`).join('')}</ul></td>
        </tr>
        <tr>
          <th>S/4 API</th>
          <td>${entry.s4Endpoints.map(e => `<div class="sl-lineage-endpoint">${_shortPath(e)}</div>`).join('')}</td>
        </tr>
        <tr><th>Cache</th><td>${entry.cache}</td></tr>
      </table>`;

    pop.style.display = 'block';

    // Position below the trigger element
    const rect = triggerEl.getBoundingClientRect();
    const pw = 480;
    let left = rect.left + window.scrollX;
    if (left + pw > window.innerWidth - 12) left = window.innerWidth - pw - 12;
    pop.style.left = Math.max(8, left) + 'px';
    pop.style.top  = (rect.bottom + window.scrollY + 6) + 'px';
    pop.style.width = pw + 'px';
  }

  function _shortPath(url) {
    return url.replace(S4_BASE, '…').replace(/'/g, '&#39;');
  }

  /** Render an ⓘ icon button that opens the lineage popover for the given key. */
  function infoBtn(key) {
    return `<button class="sl-lineage-btn" aria-label="Data source info" title="Show data source"
      onclick="event.stopPropagation();sap.ui.require(['spendlens/app/lib/DataLineage'],function(L){L.show('${key}',event.currentTarget)})">ⓘ</button>`;
  }

  /**
   * Render a collapsible Audit card inline in a page.
   * Shows: entities, CAP function, calculation steps, S/4 endpoints, cache policy.
   * Toggle is CSS-only (class "open") so no JS dependency at render time.
   */
  function auditCard(key) {
    const entry = REGISTRY[key];
    if (!entry) return '';
    return `
      <div class="sl-audit-card">
        <div class="sl-audit-card-header" onclick="this.closest('.sl-audit-card').classList.toggle('open')"
          role="button" aria-expanded="false">
          <span class="sl-audit-card-title">Data Source &amp; Formula — ${entry.title}</span>
          <span class="sl-audit-card-chevron">▼</span>
        </div>
        <div class="sl-audit-card-body">
          <div class="sl-audit-source"><strong>Entities:</strong> ${entry.entities.join(', ')}</div>
          <div class="sl-audit-source"><strong>CAP Function:</strong> <code>${entry.capFunction}</code></div>
          <div class="sl-audit-section-label">Calculation</div>
          <div class="sl-audit-formula">${entry.aggregation.map(a => `• ${a}`).join('<br>')}</div>
          <div class="sl-audit-section-label">S/4HANA API Calls</div>
          ${entry.s4Endpoints.map(e => `<div class="sl-lineage-endpoint">• ${_shortPath(e)}</div>`).join('')}
          <div class="sl-audit-section-label">Caching</div>
          <div class="sl-audit-source">${entry.cache}</div>
        </div>
      </div>`;
  }

  return { show, infoBtn, auditCard, REGISTRY };
});
