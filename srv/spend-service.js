'use strict';
const cds = require('@sap/cds');
const NodeCache = require('node-cache');

// KPI cache: 5-minute TTL, keyed by filterHash so each user/filter combo is independent
const kpiCache = new NodeCache({ stdTTL: 300, checkperiod: 60 });

// Config cache: 30-second TTL — short enough to pick up UI changes quickly
const cfgCache = new NodeCache({ stdTTL: 30, checkperiod: 10 });

// Raw data cache: 24-hour TTL for PO headers (per date range) and items (global).
// Cache is bypassed by the user-triggered Refresh button (x-spend-refresh header).
const rawDataCache = new NodeCache({ stdTTL: 86400, checkperiod: 3600 });

// S/4 API request counters — incremented on every actual HTTP call to S/4HANA.
const s4Stats = { session: 0, today: 0, todayDate: '' };
function _trackS4Request() {
  const today = new Date().toISOString().slice(0, 10);
  if (s4Stats.todayDate !== today) { s4Stats.today = 0; s4Stats.todayDate = today; }
  s4Stats.session++;
  s4Stats.today++;
}

/** Read active config from DB (or cache). Falls back to env var for migration. */
async function getConfig() {
  const cached = cfgCache.get('appConfig');
  if (cached) return cached;
  try {
    const { AppConfig } = cds.db.entities;
    const row = await SELECT.one.from(AppConfig).where({ configKey: 'main' });
    const cfg = row || { authMode: process.env.SPEND_AUTH_MODE || 'basic', destinationName: 'S4D_PP' };
    cfgCache.set('appConfig', cfg);
    return cfg;
  } catch {
    return { authMode: process.env.SPEND_AUTH_MODE || 'basic', destinationName: 'S4D_PP' };
  }
}

/**
 * Read OData function parameters robustly from both CAP's req.data (path-level
 * params, e.g. Function(dateFrom=2024-01-01,dateField='CreationDate')) AND the
 * raw HTTP query string (legacy format: Function()?dateFrom=...).
 *
 * CAP only populates req.data from path-level OData function params.  Query-
 * string params are NOT mapped to req.data for function calls.  This helper
 * lets both URL formats work without a breaking change.
 */
function _fnParams(req) {
  const d = req.data || {};
  // If CAP already populated at least one recognised field, prefer req.data
  if (d.dateFrom || d.dateTo || d.dimension || d.filters ||
      d.top || d.groupBy || d.maxRows || d.search || d.dateField) {
    return d;
  }
  // Fallback to raw Express query string
  const q = req._.req?.query || {};
  return {
    dateFrom:   q.dateFrom   || undefined,
    dateTo:     q.dateTo     || undefined,
    dateField:  q.dateField  || undefined,
    filters:    q.filters    || undefined,
    search:     q.search     || undefined,
    dimension:  q.dimension  || undefined,
    groupBy:    q.groupBy    || undefined,
    top:        q.top     != null ? Number(q.top)     : undefined,
    maxRows:    q.maxRows != null ? Number(q.maxRows) : undefined,
  };
}

module.exports = class SpendService extends cds.ApplicationService {

  async init() {
    const { SpendByDimension, SpendTrend, TopSuppliers, KpiSummary, ExportPOItems, AlertCount, FilterValues, SystemInfo, POMonitorRows } = this.operations;

    this.on('READ', 'PurchaseOrders',     req => this._delegateToS4(req));
    this.on('READ', 'PurchaseOrderItems', req => this._delegateToS4(req));
    this.on('READ', 'AccountAssignments', req => this._delegateToS4(req));

    this.on(SpendByDimension, req => this._spendByDimension(req));
    this.on(SpendTrend,       req => this._spendTrend(req));
    this.on(TopSuppliers,     req => this._topSuppliers(req));
    this.on(KpiSummary,       req => this._kpiSummary(req));
    this.on(ExportPOItems,    req => this._exportPOItems(req));
    this.on(AlertCount,       req => this._alertCount(req));
    this.on(FilterValues,     req => this._filterValues(req));
    this.on(SystemInfo,       req => this._systemInfo(req));
    this.on(POMonitorRows,    req => this._poMonitorRows(req));

    await super.init();
  }

  // ─── Destination client ────────────────────────────────────────────────────

  async _getDestinationUrl(req) {
    // CAP resolves the destination via the bound connectivity service.
    // For local dev, default-env.json supplies the destination config.
    const svc = await cds.connect.to('API_PURCHASEORDER_2');
    return svc;
  }

  /** Forward READ requests directly to S/4HANA via CAP remote service. */
  async _delegateToS4(req) {
    _trackS4Request();
    const svc = await cds.connect.to('API_PURCHASEORDER_2');

    const entitySetMap = {
      PurchaseOrders:     'PurchaseOrder',
      PurchaseOrderItems: 'PurchaseOrderItem',
      AccountAssignments: 'PurchaseOrderAccountAssignment',
    };
    const localName = req.target?.name?.split('.').pop();
    const s4Entity  = entitySetMap[localName] || localName;

    // req._.req.query is the Express-parsed query string — more reliable than the
    // internal req._queryOptions which may be undefined in newer CAP versions.
    const rawOpts = req._.req?.query || req._queryOptions || {};

    if (localName === 'PurchaseOrderItems') {
      const safeDefaultSelect = [
        'PurchaseOrder', 'PurchaseOrderItem', 'CompanyCode', 'Plant',
        'MaterialGroup', 'NetAmount', 'DocumentCurrency',
        'GoodsReceiptLatestCreationDate', 'IsCompletelyDelivered',
        'IsFinallyInvoiced', 'IsOrderAcknRqd', 'InvoiceIsExpected',
        'PurgSafetyDataSheetStatus', 'PurgProductMarketabilityStatus',
        'PurgProdCmplncDngrsGoodsStatus'
      ];
      const options = { ...rawOpts };
      if (options['$select']) {
        const selected = options['$select'].split(',').map(s => s.trim()).filter(Boolean).filter(s => s !== 'Supplier');
        options['$select'] = selected.length ? selected.join(',') : safeDefaultSelect.join(',');
      } else {
        options['$select'] = safeDefaultSelect.join(',');
      }
      const qs = Object.entries(options).filter(([, v]) => v !== undefined && v !== '').map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
      return svc.send({ method: 'GET', path: `/${s4Entity}${qs ? `?${qs}` : ''}` });
    }

    // Headers and AccountAssignments: forward the raw query string as-is so that
    // $expand=_SupplierAddress(...) and other options reach S/4HANA unmodified.
    const qs = Object.entries(rawOpts).filter(([, v]) => v !== undefined && v !== '').map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
    return svc.send({ method: 'GET', path: `/${s4Entity}${qs ? `?${qs}` : ''}` });
  }

  // ─── Auth scope injection ──────────────────────────────────────────────────

  /**
   * For service-user mode, inject mandatory org-scope filters derived from
   * the authenticated AppUser's AppUserScope records so users can never
   * read data outside their assigned org units.
   */
  async _buildScopeFilter(req) {
    const { authMode } = await getConfig();
    if (authMode !== 'service') return null;
    const scopes = req.user?.attr?.scopes || [];
    if (!scopes.length) return null;
    const allowedDims = new Set([
      'CompanyCode',
      'Plant',
      'Supplier',
      'PurchasingOrganization',
      'PurchasingGroup',
      'PurchaseOrderType'
    ]);
    // Group scopes by dimension → single IN filter per dimension
    const byDim = {};
    for (const s of scopes) {
      if (!s || typeof s !== 'object') continue;
      const dim = typeof s.dimension === 'string' ? s.dimension.trim() : '';
      const val = s.value == null ? '' : String(s.value).trim();
      if (!dim || !val || !allowedDims.has(dim)) continue;
      (byDim[dim] = byDim[dim] || []).push(val);
    }
    return Object.keys(byDim).length ? byDim : null; // { CompanyCode: ['1000','2000'], Plant: ['0001'] }
  }

  // ─── Cache helpers ─────────────────────────────────────────────────────────

  async _cacheKey(operation, params, req) {
    const { authMode } = await getConfig();
    const userId = authMode === 'service' ? (req.user?.id || 'anon') : '__shared__';
    return `${operation}:${userId}:${JSON.stringify(params)}`;
  }

  // ─── Raw data cache helpers ────────────────────────────────────────────────

  /**
   * Fetch PO headers for a date range, caching for 24 h (user-triggered refresh via x-spend-refresh).
   * Includes _SupplierAddress expand to get OrganizationName1 (supplier name) inline.
   * Only the date range + scope are pushed to S/4 — user-selected dimension filters
   * are applied in-memory so the cached data is reusable across filter changes.
   */
  async _getRawHeaders(dateFrom, dateTo, dateField, scope, req) {
    const cacheKey = await this._cacheKey('rawH', { dateFrom, dateTo, dateField }, req);
    const cached = rawDataCache.get(cacheKey);
    if (cached && !req.headers?.['x-spend-refresh']) return cached;

    const filter = this._buildFilter({ dateFrom, dateTo, dateField, scopeFilter: scope });
    const headers = await this._fetchAllOdata('PurchaseOrder', {
      $filter:  filter || undefined,
      $select:  'PurchaseOrder,PurchaseOrderDate,CreationDate,LastChangeDateTime,CreatedByUser,ReleaseIsNotCompleted,DocumentCurrency,NetPaymentDays,DownPaymentAmount,CashDiscount1Percent,CashDiscount1Days,PurchasingProcessingStatus,CompanyCode,PurchasingOrganization,PurchasingGroup,Supplier,PurchaseOrderType',
      $expand:  '_SupplierAddress($select=OrganizationName1,StreetName,PostalCode,CityName,Country)',
    }, 10000);

    rawDataCache.set(cacheKey, headers);
    return headers;
  }

  /**
   * Fetch ALL PO items (no date filter), caching globally for 24 h.
   * Items are scoped in-memory by joining to the PO set from _getRawHeaders.
   * Broad select covers all analytics functions so one fetch serves all callers.
   */
  async _getRawItems(req) {
    const cacheKey = 'rawItems';
    const cached = rawDataCache.get(cacheKey);
    if (cached && !req.headers?.['x-spend-refresh']) return cached;

    const items = await this._fetchAllOdata('PurchaseOrderItem', {
      $select: 'PurchaseOrder,NetAmount,GrossAmount,DocumentCurrency,InvoiceIsExpected,IsFinallyInvoiced,IsCompletelyDelivered,IsOrderAcknRqd,GoodsReceiptLatestCreationDate,PlannedDeliveryDurationInDays,Plant,MaterialGroup,RequisitionerName,PurchaseOrderItemText,AccountAssignmentCategory',
    }, 50000);

    rawDataCache.set(cacheKey, items);
    return items;
  }

  /** Build Supplier → OrganizationName1 map from expanded _SupplierAddress on header rows. */
  _buildSupplierNameMap(headers) {
    const map = new Map();
    for (const h of headers) {
      if (h.Supplier && !map.has(h.Supplier)) {
        const name = h._SupplierAddress?.OrganizationName1;
        if (name) map.set(h.Supplier, name);
      }
    }
    return map;
  }

  /** In-memory search filter equivalent to _withSearchFilter (for cached rows). */
  _applySearchInMemory(rows, search, fields) {
    const s = (search || '').trim().toLowerCase();
    if (!s) return rows;
    return rows.filter(r => fields.some(f => String(r[f] || '').toLowerCase().includes(s)));
  }

  // ─── $apply query builder ──────────────────────────────────────────────────

  /**
   * Build an OData v4 $apply expression for groupby + aggregate.
   * Example: groupby((CompanyCode),aggregate(NetAmount with sum as totalNet,PurchaseOrder with countdistinct as poCount))
   */
  _buildApply({ groupBy = [], aggregations = [] }) {
    const grp  = groupBy.join(',');
    const aggs = aggregations.map(a => `${a.field} with ${a.func} as ${a.alias}`).join(',');
    if (grp && aggs) return `groupby((${grp}),aggregate(${aggs}))`;
    if (aggs)        return `aggregate(${aggs})`;
    return '';
  }

  /** Convert date range + optional extra filters to OData $filter string. */
  _buildFilter({ dateFrom, dateTo, dateField = 'CreationDate', extraFilters = {}, scopeFilter = null }) {
    const parts = [];
    if (dateFrom) {
      const fromVal = this._normalizeDateLiteral(dateField, dateFrom, 'from');
      parts.push(`${dateField} ge ${fromVal}`);
    }
    if (dateTo) {
      const toVal = this._normalizeDateLiteral(dateField, dateTo, 'to');
      parts.push(`${dateField} le ${toVal}`);
    }
    for (const [k, v] of Object.entries(extraFilters)) {
      if (Array.isArray(v)) {
        parts.push(`${k} in (${v.map(x => `'${x}'`).join(',')})`);
      } else {
        parts.push(`${k} eq '${v}'`);
      }
    }
    if (scopeFilter) {
      for (const [dim, vals] of Object.entries(scopeFilter)) {
        parts.push(`${dim} in (${vals.map(v => `'${v}'`).join(',')})`);
      }
    }
    return parts.join(' and ');
  }

  /** Execute a query against S/4 via svc.send() so OData filter strings are forwarded as-is. */
  async _odata4Get(entitySet, params) {
    _trackS4Request();
    const svc = await cds.connect.to('API_PURCHASEORDER_2');
    const qs = Object.entries(params)
      .filter(([, v]) => v !== undefined && v !== null && v !== '')
      .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`)
      .join('&');
    const result = await svc.send({ method: 'GET', path: `/${entitySet}${qs ? `?${qs}` : ''}` });
    const rows = Array.isArray(result) ? result : (result?.value || []);
    return { value: rows };
  }

  async _safeOdata4Get(entitySet, params) {
    try {
      return await this._odata4Get(entitySet, params);
    } catch (e) {
      cds.log('spend-service').warn(`Remote query failed for ${entitySet}: ${e.message || e}`);
      return { value: [] };
    }
  }

  // ─── Function implementations ──────────────────────────────────────────────

  async _kpiSummary(req) {
    const { dateFrom, dateTo, dateField = 'CreationDate', filters = '{}', search = '' } = _fnParams(req);
    const extra = this._parseFilters(filters);
    const scope = await this._buildScopeFilter(req);
    const cacheKey = await this._cacheKey('kpi', { dateFrom, dateTo, dateField, extra, search }, req);

    const cached = kpiCache.get(cacheKey);
    if (cached && !req.headers?.['x-spend-refresh']) return cached;

    const headerFilters = this._pickFilters(extra, ['CompanyCode', 'PurchasingOrganization', 'PurchasingGroup', 'Supplier', 'PurchaseOrderType']);
    const itemFilters   = this._pickFilters(extra, ['Plant', 'MaterialGroup', 'RequisitionerName']);

    const [allHeaders, allItems] = await Promise.all([
      this._getRawHeaders(dateFrom, dateTo, dateField, scope, req),
      this._getRawItems(req),
    ]);
    const searchedHeaders = this._applySearchInMemory(allHeaders, search, ['PurchaseOrder', 'Supplier', 'CompanyCode', 'PurchasingOrganization', 'PurchasingGroup', 'PurchaseOrderType']);
    const headerRows = this._applyRowFilters(searchedHeaders, headerFilters);
    const poSet = new Set(headerRows.map(h => h.PurchaseOrder).filter(Boolean));
    const itemRows = allItems.filter(i => poSet.has(i.PurchaseOrder));
    const filteredItems = this._applyRowFilters(itemRows, itemFilters);
    cds.log('spend-service').info(`KPI aggregation rows: headers=${headerRows.length}, poSet=${poSet.size}, items=${itemRows.length}`);

    const poTotals = new Map();
    const poOpen = new Set();
    const poOutstanding = new Set();
    const poUnack = new Set();
    const poOverdue = new Set();
    let totalNet = 0;
    let openValue = 0;
    let outstandingValue = 0;
    let overdueValue = 0;
    const today = new Date().toISOString().split('T')[0];

    let invoicedValue = 0;
    let deliveredValue = 0;
    for (const r of filteredItems) {
      const po = r.PurchaseOrder;
      const net = Number(r.NetAmount || 0);
      totalNet += net;
      poTotals.set(po, (poTotals.get(po) || 0) + net);
      if (!r.IsFinallyInvoiced) {
        openValue += net;
        poOpen.add(po);
      }
      if (r.InvoiceIsExpected && !r.IsFinallyInvoiced) {
        outstandingValue += net;
        poOutstanding.add(po);
      }
      if (r.IsOrderAcknRqd) poUnack.add(po);
      const grDate = this._toIsoDate(r.GoodsReceiptLatestCreationDate);
      if (grDate && grDate < today && !r.IsCompletelyDelivered) {
        poOverdue.add(po);
        overdueValue += net;
      }
      if (r.IsFinallyInvoiced)     invoicedValue  += net;
      if (r.IsCompletelyDelivered) deliveredValue += net;
    }

    const pendingReleaseSet = new Set(headerRows.filter(r => r.ReleaseIsNotCompleted).map(r => r.PurchaseOrder));
    let pendingReleaseValue = 0;
    for (const po of pendingReleaseSet) pendingReleaseValue += poTotals.get(po) || 0;

    // Cash discount: only count POs where the discount window (CreationDate + CashDiscount1Days) is still open.
    const cashDiscountOpportunity = headerRows.reduce((sum, r) => {
      const pct  = Number(r.CashDiscount1Percent || 0);
      const days = Number(r.CashDiscount1Days    || 0);
      if (!(pct > 0)) return sum;
      if (days > 0 && r.CreationDate) {
        const expiry = new Date(r.CreationDate);
        expiry.setDate(expiry.getDate() + Math.ceil(days));
        if (expiry.toISOString().split('T')[0] < today) return sum; // window already closed
      }
      const poNet = poTotals.get(r.PurchaseOrder) || 0;
      return sum + (poNet * pct / 100);
    }, 0);

    // Blocked POs (PurchasingProcessingStatus = 'B')
    const blockedSet = new Set(headerRows.filter(r => r.PurchasingProcessingStatus === 'B').map(r => r.PurchaseOrder));
    let blockedValue = 0;
    for (const po of blockedSet) blockedValue += poTotals.get(po) || 0;

    const activeSupplierCount = new Set(headerRows.map(r => r.Supplier).filter(Boolean)).size;

    const supplierSpendMap = new Map();
    for (const r of headerRows) {
      if (!r.Supplier) continue;
      supplierSpendMap.set(r.Supplier, (supplierSpendMap.get(r.Supplier) || 0) + (poTotals.get(r.PurchaseOrder) || 0));
    }
    const top3Spend = [...supplierSpendMap.values()].sort((a, b) => b - a).slice(0, 3).reduce((s, v) => s + v, 0);
    const supplierConcentrationPct = totalNet > 0 ? (top3Spend / totalNet) * 100 : 0;

    const fullyInvoicedPct      = totalNet > 0 ? (invoicedValue  / totalNet) * 100 : 0;
    const deliveryCompletionPct = totalNet > 0 ? (deliveredValue / totalNet) * 100 : 0;

    // CapEx/OpEx classification using AccountAssignmentCategory from items
    const cfg = await getConfig();
    const capexSet = new Set((cfg.capexCategories || 'A,P,Q').split(',').map(s => s.trim()).filter(Boolean));
    let capexAmount = 0, opexAmount = 0;
    for (const r of filteredItems) {
      const net = Number(r.NetAmount || 0);
      const cat = r.AccountAssignmentCategory || '';
      if (capexSet.has(cat)) capexAmount += net;
      else opexAmount += net;
    }

    const result = {
      totalNetAmount:           totalNet,
      openPOValue:              openValue,
      pendingReleaseValue:      pendingReleaseValue,
      pendingReleaseCount:      pendingReleaseSet.size,
      outstandingInvoiceValue:  outstandingValue,
      cashDiscountOpportunity,
      blockedPOCount:           blockedSet.size,
      blockedPOValue:           blockedValue,
      overduePOCount:           poOverdue.size,
      overduePOValue:           overdueValue,
      unacknowledgedPOCount:    poUnack.size,
      totalPOCount:             new Set(filteredItems.map(r => r.PurchaseOrder)).size,
      activeSupplierCount,
      supplierConcentrationPct,
      fullyInvoicedPct,
      deliveryCompletionPct,
      capexAmount,
      opexAmount,
      currency:                 extra.DocumentCurrency || headerRows[0]?.DocumentCurrency || itemRows[0]?.DocumentCurrency || 'EUR',
    };

    kpiCache.set(cacheKey, result);
    return result;
  }

  async _spendByDimension(req) {
    const { dimension, dateFrom, dateTo, dateField = 'CreationDate', filters = '{}', search = '' } = _fnParams(req);
    const extra = this._parseFilters(filters);
    const scope = await this._buildScopeFilter(req);
    const cacheKey = await this._cacheKey('spendByDim', { dimension, dateFrom, dateTo, dateField, extra, search }, req);

    const cached = kpiCache.get(cacheKey);
    if (cached && !req.headers?.['x-spend-refresh']) return cached;

    const dim = dimension || 'CompanyCode';
    const headerDims = new Set(['CompanyCode', 'PurchasingOrganization', 'PurchasingGroup', 'Supplier', 'PurchaseOrderType']);
    let rows = [];
    const headerFilters = this._pickFilters(extra, ['CompanyCode', 'PurchasingOrganization', 'PurchasingGroup', 'Supplier', 'PurchaseOrderType']);
    const itemFilters   = this._pickFilters(extra, ['Plant', 'MaterialGroup', 'RequisitionerName']);

    const [allHeaders, allItems] = await Promise.all([
      this._getRawHeaders(dateFrom, dateTo, dateField, scope, req),
      this._getRawItems(req),
    ]);
    const searchedHeaders = this._applySearchInMemory(allHeaders, search, ['PurchaseOrder', 'Supplier', 'CompanyCode', 'PurchasingOrganization', 'PurchasingGroup', 'PurchaseOrderType']);
    const headerRows = this._applyRowFilters(searchedHeaders, headerFilters);
    const poSet = new Set(headerRows.map(h => h.PurchaseOrder).filter(Boolean));
    const itemsRaw = allItems.filter(i => poSet.has(i.PurchaseOrder));
    const items = this._applyRowFilters(itemsRaw, itemFilters);

    if (dim === 'CapExOpEx') {
      const cfg2 = await getConfig();
      const capexSet2 = new Set((cfg2.capexCategories || 'A,P,Q').split(',').map(s => s.trim()).filter(Boolean));
      const groups = {
        CapEx: { netAmount: 0, pos: new Set(), currency: 'EUR' },
        OpEx:  { netAmount: 0, pos: new Set(), currency: 'EUR' }
      };
      for (const it of items) {
        const cat = it.AccountAssignmentCategory || '';
        const key = capexSet2.has(cat) ? 'CapEx' : 'OpEx';
        groups[key].netAmount += Number(it.NetAmount || 0);
        groups[key].pos.add(it.PurchaseOrder);
        groups[key].currency = it.DocumentCurrency || groups[key].currency;
      }
      rows = Object.entries(groups).map(([k, v]) => ({
        dimensionValue: k, dimensionLabel: k,
        netAmount: v.netAmount, poCount: v.pos.size,
        currency: extra.DocumentCurrency || v.currency || 'EUR'
      }));
      kpiCache.set(cacheKey, rows);
      return rows;
    } else if (headerDims.has(dim)) {
      const supNameMap = dim === 'Supplier' ? this._buildSupplierNameMap(headerRows) : new Map();
      const po2dim = new Map(headerRows.map(h => [h.PurchaseOrder, h[dim] || '']));
      const agg = new Map();
      for (const it of items) {
        const dimVal = po2dim.get(it.PurchaseOrder);
        if (dimVal == null) continue;
        const key = dimVal || '';
        const cur = agg.get(key) || { netAmount: 0, pos: new Set(), currency: it.DocumentCurrency || 'EUR' };
        cur.netAmount += Number(it.NetAmount || 0);
        cur.pos.add(it.PurchaseOrder);
        agg.set(key, cur);
      }
      rows = [...agg.entries()].map(([dimensionValue, v]) => ({
        dimensionValue,
        dimensionLabel: supNameMap.get(dimensionValue) || dimensionValue,
        netAmount: v.netAmount,
        poCount: v.pos.size,
        currency: extra.DocumentCurrency || v.currency || 'EUR'
      })).sort((a, b) => b.netAmount - a.netAmount).slice(0, 50);
    } else {
      const agg = new Map();
      for (const it of items) {
        const key = it[dim] || '';
        const cur = agg.get(key) || { netAmount: 0, pos: new Set(), currency: it.DocumentCurrency || 'EUR' };
        cur.netAmount += Number(it.NetAmount || 0);
        cur.pos.add(it.PurchaseOrder);
        agg.set(key, cur);
      }
      rows = [...agg.entries()].map(([dimensionValue, v]) => ({
        dimensionValue,
        dimensionLabel: dimensionValue,
        netAmount: v.netAmount,
        poCount: v.pos.size,
        currency: extra.DocumentCurrency || v.currency || 'EUR'
      })).sort((a, b) => b.netAmount - a.netAmount).slice(0, 50);
    }

    kpiCache.set(cacheKey, rows);
    return rows;
  }

  async _spendTrend(req) {
    const { dateFrom, dateTo, dateField = 'CreationDate', groupBy = '', filters = '{}', search = '' } = _fnParams(req);
    const extra = this._parseFilters(filters);
    const scope = await this._buildScopeFilter(req);
    const cacheKey = await this._cacheKey('trend', { dateFrom, dateTo, dateField, groupBy, extra, search }, req);

    const cached = kpiCache.get(cacheKey);
    if (cached && !req.headers?.['x-spend-refresh']) return cached;

    const headerFilters = this._pickFilters(extra, ['CompanyCode', 'PurchasingOrganization', 'PurchasingGroup', 'Supplier', 'PurchaseOrderType']);
    const itemFilters   = this._pickFilters(extra, ['Plant', 'MaterialGroup', 'RequisitionerName']);

    const [allHeaders, allItems] = await Promise.all([
      this._getRawHeaders(dateFrom, dateTo, dateField, scope, req),
      this._getRawItems(req),
    ]);
    const searchedHeaders = this._applySearchInMemory(allHeaders, search, ['PurchaseOrder', 'Supplier', 'CompanyCode', 'PurchasingOrganization', 'PurchasingGroup', 'PurchaseOrderType']);
    const headers = this._applyRowFilters(searchedHeaders, headerFilters);
    const poSet = new Set(headers.map(h => h.PurchaseOrder).filter(Boolean));
    const itemsRaw = allItems.filter(i => poSet.has(i.PurchaseOrder));
    const items = this._applyRowFilters(itemsRaw, itemFilters);
    const po2group = new Map(headers.map(h => [h.PurchaseOrder, groupBy ? (h[groupBy] || '') : '']));
    const po2date = new Map(headers.map(h => [h.PurchaseOrder, this._headerDateValue(h, dateField)]));
    const agg = new Map();
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

    for (const it of items) {
      const d = po2date.get(it.PurchaseOrder);
      if (!d) continue;
      const y = Number(String(d).slice(0, 4));
      const m = Number(String(d).slice(5, 7));
      const gb = groupBy ? (po2group.get(it.PurchaseOrder) || '') : '';
      const key = `${y}-${m}-${gb}`;
      const cur = agg.get(key) || { year: y, month: m, netAmount: 0, pos: new Set(), groupByValue: gb, currency: it.DocumentCurrency || 'EUR' };
      cur.netAmount += Number(it.NetAmount || 0);
      cur.pos.add(it.PurchaseOrder);
      agg.set(key, cur);
    }

    const rows = [...agg.values()]
      .sort((a, b) => (a.year - b.year) || (a.month - b.month))
      .map(v => ({
        year: v.year,
        month: v.month,
        label: `${months[v.month - 1] || '?'} ${v.year}`,
        netAmount: v.netAmount,
        poCount: v.pos.size,
        currency: v.currency,
        groupByValue: v.groupByValue,
      }));

    kpiCache.set(cacheKey, rows);
    return rows;
  }

  async _topSuppliers(req) {
    const { dateFrom, dateTo, dateField = 'CreationDate', filters = '{}', search = '' } = _fnParams(req);
    const extra = this._parseFilters(filters);
    const scope = await this._buildScopeFilter(req);
    const cacheKey = await this._cacheKey('topSuppliers', { dateFrom, dateTo, dateField, extra, search }, req);

    const cached = kpiCache.get(cacheKey);
    if (cached && !req.headers?.['x-spend-refresh']) return cached;

    const headerFilters = this._pickFilters(extra, ['CompanyCode', 'PurchasingOrganization', 'PurchasingGroup', 'Supplier', 'PurchaseOrderType']);
    const itemFilters   = this._pickFilters(extra, ['Plant', 'MaterialGroup', 'RequisitionerName']);

    const [allHeaders, allItems] = await Promise.all([
      this._getRawHeaders(dateFrom, dateTo, dateField, scope, req),
      this._getRawItems(req),
    ]);
    const searchedHeaders = this._applySearchInMemory(allHeaders, search, ['PurchaseOrder', 'Supplier', 'CompanyCode', 'PurchasingOrganization', 'PurchasingGroup', 'PurchaseOrderType']);
    const headers = this._applyRowFilters(searchedHeaders, headerFilters);
    const poSet = new Set(headers.map(h => h.PurchaseOrder).filter(Boolean));
    const itemsRaw = allItems.filter(i => poSet.has(i.PurchaseOrder));
    const items = this._applyRowFilters(itemsRaw, itemFilters);

    const supNameMap = this._buildSupplierNameMap(headers);
    const po2sup = new Map(headers.map(h => [h.PurchaseOrder, h.Supplier || '']));
    const agg = new Map();
    for (const it of items) {
      const supplier = po2sup.get(it.PurchaseOrder);
      if (!supplier) continue;
      const cur = agg.get(supplier) || { supplier, netAmount: 0, pos: new Set(), currency: it.DocumentCurrency || 'EUR', leadSum: 0, leadCount: 0 };
      cur.netAmount += Number(it.NetAmount || 0);
      cur.pos.add(it.PurchaseOrder);
      const ld = Number(it.PlannedDeliveryDurationInDays || 0);
      if (ld > 0) { cur.leadSum += ld; cur.leadCount += 1; }
      agg.set(supplier, cur);
    }

    const rows = [...agg.values()].sort((a, b) => b.netAmount - a.netAmount);
    const total = rows.reduce((s, r) => s + r.netAmount, 0);
    const result = rows.map(r => ({
      supplier: r.supplier,
      supplierName: supNameMap.get(r.supplier) || r.supplier,
      netAmount: r.netAmount,
      poCount: r.pos.size,
      sharePercent: total > 0 ? Math.round((r.netAmount / total) * 10000) / 100 : 0,
      currency: extra.DocumentCurrency || r.currency || 'EUR',
      avgLeadDays: r.leadCount > 0 ? Math.round(r.leadSum / r.leadCount) : null,
    }));

    kpiCache.set(cacheKey, result);
    return result;
  }

  async _exportPOItems(req) {
    const { dateFrom, dateTo, dateField = 'CreationDate', filters = '{}', maxRows = 5000 } = _fnParams(req);
    const extra = this._parseFilters(filters);
    const scope = await this._buildScopeFilter(req);
    const effectiveDateField = this._resolveItemDateField(dateField);
    const filter = this._buildFilter({ dateFrom, dateTo, dateField: effectiveDateField, extraFilters: extra, scopeFilter: scope });

    const raw = await this._safeOdata4Get('PurchaseOrderItem', {
      $filter:  filter,
      $select:  'PurchaseOrder,PurchaseOrderItem,CompanyCode,Plant,Supplier,MaterialGroup,PurchaseOrderType,DocumentCurrency,OrderQuantity,BaseUnit,NetAmount,GrossAmount,GoodsReceiptLatestCreationDate,IsCompletelyDelivered,IsFinallyInvoiced',
      $top:     Math.min(maxRows, 10000),
      $orderby: `${effectiveDateField} desc`,
    });

    const rows = raw?.value || [];
    if (!rows.length) return 'No data found for the selected filters.\n';

    // Column set: item-level fields only.
    // PurchasingOrganization/PurchasingGroup/CreatedByUser are header fields — not available per item line.
    const csvHeaders = [
      'PO Number','Item','Company Code','Plant',
      'Supplier','Material Group','PO Type','Net Amount','Currency',
      'Quantity','UOM','Gross Amount','GR Deadline',
      'Fully Delivered','Finally Invoiced',
    ];

    const escape = v => {
      const s = String(v ?? '');
      return s.includes(',') || s.includes('"') || s.includes('\n') ? `"${s.replace(/"/g, '""')}"` : s;
    };

    const lines = [csvHeaders.join(',')];
    for (const r of rows) {
      lines.push([
        r.PurchaseOrder, r.PurchaseOrderItem, r.CompanyCode, r.Plant,
        r.Supplier, r.MaterialGroup,
        r.PurchaseOrderType, r.NetAmount, r.DocumentCurrency,
        r.OrderQuantity, r.BaseUnit, r.GrossAmount,
        r.GoodsReceiptLatestCreationDate,
        r.IsCompletelyDelivered ? 'Yes' : 'No',
        r.IsFinallyInvoiced     ? 'Yes' : 'No',
      ].map(escape).join(','));
    }

    return lines.join('\r\n');
  }

  async _alertCount(req) {
    try {
      const { SpendAlert } = cds.db.entities;
      const result = await SELECT.one.from(SpendAlert)
        .columns('count(*) as cnt')
        .where({ isActive: true, isTriggered: true });
      return result?.cnt ?? 0;
    } catch {
      return 0;
    }
  }

  async _filterValues(req) {
    const { dateFrom, dateTo, dateField = 'CreationDate' } = _fnParams(req);
    const scope = await this._buildScopeFilter(req);
    const cacheKey = await this._cacheKey('filterValues', { dateFrom, dateTo, dateField }, req);

    const cached = kpiCache.get(cacheKey);
    if (cached && !req.headers?.['x-spend-refresh']) return cached;

    // Date range is the leading filter — other filter values are derived from POs in that range.
    const [headers, allItems] = await Promise.all([
      this._getRawHeaders(dateFrom, dateTo, dateField, scope, req),
      this._getRawItems(req),
    ]);

    const validPOs = new Set(headers.map(h => h.PurchaseOrder).filter(Boolean));
    const items = allItems.filter(i => validPOs.has(i.PurchaseOrder));

    const unique = arr => [...new Set(arr.filter(Boolean))].sort();

    // Supplier entries: ID + name from _SupplierAddress expand
    const supNameMap = this._buildSupplierNameMap(headers);
    const suppliers = unique(headers.map(h => h.Supplier))
      .map(id => ({ id, name: supNameMap.get(id) || id }));

    // Requestor entries: RequisitionerName is the user identifier on PO items
    const requestors = unique(items.map(i => i.RequisitionerName))
      .map(name => ({ id: name, name }));

    const result = {
      companyCodes:       unique(headers.map(h => h.CompanyCode)),
      plants:             unique(items.map(i => i.Plant)),
      purchasingOrgs:     unique(headers.map(h => h.PurchasingOrganization)),
      purchasingGroups:   unique(headers.map(h => h.PurchasingGroup)),
      materialGroups:     unique(items.map(i => i.MaterialGroup)),
      purchaseOrderTypes: unique(headers.map(h => h.PurchaseOrderType)),
      suppliers,
      requestors,
    };

    kpiCache.set(cacheKey, result);
    return result;
  }

  async _systemInfo(req) {
    const cfg = await getConfig();
    const { destinationName = 'S4D_PP', sapClient = '' } = cfg;
    let status = 'unknown';
    try {
      const svc = await cds.connect.to('API_PURCHASEORDER_2');
      await svc.send({ method: 'GET', path: '/PurchaseOrder?$top=1&$select=PurchaseOrder' });
      status = 'connected';
    } catch {
      status = 'error';
    }
    return {
      destinationName,
      sapClient,
      status,
      requestCountSession: s4Stats.session,
      requestCountToday:   s4Stats.today,
    };
  }

  // ─── Utilities ─────────────────────────────────────────────────────────────

  _parseFilters(filtersJson) {
    try {
      const s = (filtersJson == null ? '' : String(filtersJson)).trim();
      if (!s || s === '{}') return {};
      // Handle URL-encoded JSON (e.g. %7B%22Supplier%22%3A%5B%22A001%22%5D%7D)
      const decoded = /%[0-9A-Fa-f]{2}/.test(s) ? decodeURIComponent(s) : s;
      return JSON.parse(decoded) || {};
    } catch { return {}; }
  }

  _pickFilters(allFilters, allowedKeys) {
    const allowed = new Set(allowedKeys || []);
    const picked = {};
    Object.entries(allFilters || {}).forEach(([k, v]) => {
      if (allowed.has(k)) picked[k] = v;
    });
    return picked;
  }

  _applyRowFilters(rows, filters) {
    const entries = Object.entries(filters || {}).filter(([, vals]) => Array.isArray(vals) && vals.length);
    if (!entries.length) return rows;
    return (rows || []).filter(row => entries.every(([k, vals]) => vals.includes(row[k])));
  }

  _escapeODataString(v) {
    return String(v || '').replace(/'/g, "''");
  }

  _withSearchFilter(baseFilter, search, fields) {
    const s = (search || '').trim();
    if (!s) return baseFilter;
    const safe = this._escapeODataString(s);
    const clause = `(${(fields || []).map(f => `contains(${f},'${safe}')`).join(' or ')})`;
    return baseFilter ? `${baseFilter} and ${clause}` : clause;
  }

  _pick(response, field, fallback) {
    const val = response?.value?.[0]?.[field] ?? response?.[field];
    return val != null ? Number(val) : fallback;
  }

  _calcCashDiscount(rows) {
    if (!rows?.value) return 0;
    return rows.value.reduce((sum, r) => {
      const net  = Number(r.NetAmount          || 0);
      const pct  = Number(r.CashDiscount1Percent || 0);
      return sum + (net * pct / 100);
    }, 0);
  }

  _resolveItemDateField(dateField) {
    const allowed = new Set(['GoodsReceiptLatestCreationDate']);
    return allowed.has(dateField) ? dateField : 'GoodsReceiptLatestCreationDate';
  }

  /**
   * Convert any SAP/OData date representation to a plain 'YYYY-MM-DD' string.
   * Handles:
   *   - ISO date            '2024-01-15'              → '2024-01-15'
   *   - ISO datetime (UTC)  '2024-01-15T10:30:00Z'   → '2024-01-15'
   *   - OData v2 /Date()    '/Date(1234567890000)/'   → parsed via Date()
   *   - JavaScript Date     new Date(...)             → local date parts
   *   - null / undefined                             → ''
   */
  _toIsoDate(val) {
    if (!val) return '';
    if (val instanceof Date) {
      const y = val.getFullYear();
      const m = String(val.getMonth() + 1).padStart(2, '0');
      const d = String(val.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }
    const s = String(val);
    // OData v2 /Date(milliseconds+offset)/ format
    const odataMatch = s.match(/^\/Date\(([-\d]+)(?:[+-]\d{4})?\)\//);
    if (odataMatch) {
      const dt = new Date(Number(odataMatch[1]));
      return dt.toISOString().slice(0, 10);
    }
    // ISO datetime: '2024-01-15T10:30:00Z' or '2024-01-15T10:30:00.000Z'
    if (s.length > 10 && s[10] === 'T') return s.slice(0, 10);
    // Plain date
    return s.slice(0, 10);
  }

  _normalizeDateLiteral(dateField, value, edge) {
    // S/4 requires full DateTimeOffset literals for DateTime fields.
    if (dateField === 'LastChangeDateTime') {
      const s = String(value || '');
      // Already a full datetime literal – ensure Z suffix but don't double-add
      if (s.includes('T')) return s.endsWith('Z') ? s : `${s}Z`;
      // Bare date '2024-01-01' → expand to midnight / end-of-day UTC
      if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
        return edge === 'to' ? `${s}T23:59:59Z` : `${s}T00:00:00Z`;
      }
    }
    return value;
  }

  async _fetchAllOdata(entitySet, params = {}, maxRows = 5000, pageSize = 1000) {
    const all = [];
    let skip = 0;
    while (all.length < maxRows) {
      const batchSize = Math.min(pageSize, maxRows - all.length);
      const res = await this._safeOdata4Get(entitySet, { ...params, $top: batchSize, $skip: skip });
      const rows = Array.isArray(res)
        ? res
        : (res?.value || res?.d?.results || []);
      all.push(...rows);
      if (rows.length < batchSize) break;
      skip += rows.length;
    }
    return all;
  }

  _headerDateValue(header, dateField) {
    if (dateField === 'LastChangeDateTime') {
      return this._toIsoDate(header.LastChangeDateTime) || this._toIsoDate(header.CreationDate);
    }
    return this._toIsoDate(header.CreationDate) || this._toIsoDate(header.LastChangeDateTime);
  }

  async _poMonitorRows(req) {
    const { dateFrom, dateTo, dateField = 'CreationDate', filters = '{}', search = '' } = _fnParams(req);
    const extra = this._parseFilters(filters);
    const scope = await this._buildScopeFilter(req);

    const headerFilters = this._pickFilters(extra, ['CompanyCode', 'PurchasingOrganization', 'PurchasingGroup', 'Supplier', 'PurchaseOrderType']);
    const itemFilters   = this._pickFilters(extra, ['Plant', 'MaterialGroup', 'RequisitionerName']);

    const [allHeaders, allItems] = await Promise.all([
      this._getRawHeaders(dateFrom, dateTo, dateField, scope, req),
      this._getRawItems(req),
    ]);

    let headerRows = this._applyRowFilters(allHeaders, headerFilters);
    if (search) headerRows = this._applySearchInMemory(headerRows, search, ['PurchaseOrder', 'Supplier', 'CompanyCode', 'PurchasingOrganization', 'PurchasingGroup']);

    const poSet = new Set(headerRows.map(h => h.PurchaseOrder).filter(Boolean));
    let itemRows = allItems.filter(i => poSet.has(i.PurchaseOrder));
    itemRows = this._applyRowFilters(itemRows, itemFilters);

    const today  = new Date().toISOString().split('T')[0];
    const aggMap = new Map();

    for (const item of itemRows) {
      const po = item.PurchaseOrder;
      if (!aggMap.has(po)) {
        aggMap.set(po, {
          netAmount: 0, isFinallyInvoiced: true, isCompletelyDelivered: true,
          isOrderAcknRqd: false, invoiceIsExpected: false,
          grlcDate: '', plants: new Set(), materialGroups: new Set(),
          requestors: new Set(), firstItemText: '', currency: ''
        });
      }
      const a = aggMap.get(po);
      a.netAmount += Number(item.NetAmount || 0);
      if (!item.IsFinallyInvoiced)    a.isFinallyInvoiced    = false;
      if (!item.IsCompletelyDelivered) a.isCompletelyDelivered = false;
      if (item.IsOrderAcknRqd)        a.isOrderAcknRqd        = true;
      if (item.InvoiceIsExpected)      a.invoiceIsExpected     = true;
      if (item.Plant)                  a.plants.add(item.Plant);
      if (item.MaterialGroup)          a.materialGroups.add(item.MaterialGroup);
      if (item.RequisitionerName)      a.requestors.add(item.RequisitionerName);
      if (!a.currency && item.DocumentCurrency) a.currency = item.DocumentCurrency;
      if (!a.firstItemText && item.PurchaseOrderItemText) a.firstItemText = item.PurchaseOrderItemText;
      const grDate = this._toIsoDate(item.GoodsReceiptLatestCreationDate);
      if (grDate && (!a.grlcDate || grDate > a.grlcDate)) a.grlcDate = grDate;
    }

    const hasItemFilters = Object.keys(itemFilters).length > 0;
    const merged = headerRows
      .filter(h => !hasItemFilters || aggMap.has(h.PurchaseOrder))
      .map(h => {
      const a   = aggMap.get(h.PurchaseOrder) || {
        netAmount: 0, isFinallyInvoiced: false, isCompletelyDelivered: false,
        isOrderAcknRqd: false, invoiceIsExpected: false,
        grlcDate: '', plants: new Set(), materialGroups: new Set(), requestors: new Set(), firstItemText: '', currency: ''
      };
      const cur = h.DocumentCurrency || a.currency;
      const grlcDate = a.grlcDate;
      return {
        PurchaseOrder:              h.PurchaseOrder,
        PurchaseOrderType:          h.PurchaseOrderType,
        CompanyCode:                h.CompanyCode,
        PurchasingOrganization:     h.PurchasingOrganization,
        PurchasingGroup:            h.PurchasingGroup,
        Supplier:                   h.Supplier,
        DocumentCurrency:           cur,
        PurchasingProcessingStatus: h.PurchasingProcessingStatus,
        ReleaseIsNotCompleted:      h.ReleaseIsNotCompleted,
        PurchaseOrderDate:          h.PurchaseOrderDate,
        CreationDate:               h.CreationDate,
        LastChangeDateTime:         h.LastChangeDateTime,
        CreatedByUser:              h.CreatedByUser,
        NetPaymentDays:             h.NetPaymentDays,
        CashDiscount1Percent:       h.CashDiscount1Percent,
        CashDiscount1Days:          h.CashDiscount1Days,
        DownPaymentAmount:          h.DownPaymentAmount,
        _SupplierAddress:           h._SupplierAddress || null,
        _supplierName:              h._SupplierAddress?.OrganizationName1 || '',
        _netAmount:                 a.netAmount,
        _currency:                  cur,
        _isFinallyInvoiced:         a.isFinallyInvoiced,
        _isCompletelyDelivered:     a.isCompletelyDelivered,
        _isUnack:                   a.isOrderAcknRqd,
        _invoiceIsExpected:         a.invoiceIsExpected,
        _grlcDate:                  grlcDate,
        _isOverdue:                 !!(grlcDate && grlcDate < today && !a.isCompletelyDelivered),
        _plants:                    [...a.plants].join(', '),
        _materialGroups:            [...a.materialGroups].join(', '),
        _requestors:                [...a.requestors].join(', '),
        _description:               a.firstItemText
      };
    });

    cds.log('spend-service').info(`POMonitorRows: ${merged.length} rows (headers=${headerRows.length}, items=${itemRows.length})`);
    return JSON.stringify(merged);
  }
};
