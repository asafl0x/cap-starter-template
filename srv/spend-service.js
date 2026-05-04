'use strict';
const cds = require('@sap/cds');
const NodeCache = require('node-cache');

// KPI cache: 5-minute TTL, keyed by filterHash so each user/filter combo is independent
const kpiCache = new NodeCache({ stdTTL: 300, checkperiod: 60 });

// Config cache: 30-second TTL — short enough to pick up UI changes quickly
const cfgCache = new NodeCache({ stdTTL: 30, checkperiod: 10 });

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

module.exports = class SpendService extends cds.ApplicationService {

  async init() {
    const { SpendByDimension, SpendTrend, TopSuppliers, KpiSummary, ExportPOItems, AlertCount } = this.operations;

    this.on('READ', 'PurchaseOrders',     req => this._delegateToS4(req));
    this.on('READ', 'PurchaseOrderItems', req => this._delegateToS4(req));
    this.on('READ', 'AccountAssignments', req => this._delegateToS4(req));

    this.on(SpendByDimension, req => this._spendByDimension(req));
    this.on(SpendTrend,       req => this._spendTrend(req));
    this.on(TopSuppliers,     req => this._topSuppliers(req));
    this.on(KpiSummary,       req => this._kpiSummary(req));
    this.on(ExportPOItems,    req => this._exportPOItems(req));
    this.on(AlertCount,       req => this._alertCount(req));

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
    const svc = await cds.connect.to('API_PURCHASEORDER_2');
    return svc.run(req.query);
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
    // Group scopes by dimension → single IN filter per dimension
    const byDim = {};
    for (const s of scopes) {
      (byDim[s.dimension] = byDim[s.dimension] || []).push(s.value);
    }
    return byDim; // { CompanyCode: ['1000','2000'], Plant: ['0001'] }
  }

  // ─── Cache helpers ─────────────────────────────────────────────────────────

  async _cacheKey(operation, params, req) {
    const { authMode } = await getConfig();
    const userId = authMode === 'service' ? (req.user?.id || 'anon') : '__shared__';
    return `${operation}:${userId}:${JSON.stringify(params)}`;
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
    if (dateFrom) parts.push(`${dateField} ge ${dateFrom}`);
    if (dateTo)   parts.push(`${dateField} le ${dateTo}`);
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

  /** Execute a raw OData v4 GET against S/4HANA via the registered destination. */
  async _odata4Get(entitySet, params) {
    const svc = await cds.connect.to('API_PURCHASEORDER_2');
    const qs = Object.entries(params)
      .filter(([, v]) => v !== undefined && v !== '')
      .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
      .join('&');
    const url = `/${entitySet}?${qs}`;
    // Use CAP's send() which handles auth header injection per destination config
    return svc.send({ method: 'GET', path: url });
  }

  // ─── Function implementations ──────────────────────────────────────────────

  async _kpiSummary(req) {
    const { dateFrom, dateTo, dateField = 'CreationDate', filters = '{}' } = req.data;
    const extra = this._parseFilters(filters);
    const scope = this._buildScopeFilter(req);
    const cacheKey = await this._cacheKey('kpi', { dateFrom, dateTo, dateField, extra }, req);

    const cached = kpiCache.get(cacheKey);
    if (cached && !req.headers?.['x-spend-refresh']) return cached;

    const filter = this._buildFilter({ dateFrom, dateTo, dateField, extraFilters: extra, scopeFilter: scope });

    // All KPI values via a single $apply aggregate on PurchaseOrderItem for amounts
    const itemApply = this._buildApply({
      aggregations: [
        { field: 'NetAmount',    func: 'sum',           alias: 'totalNet'    },
        { field: 'GrossAmount',  func: 'sum',           alias: 'totalGross'  },
        { field: 'PurchaseOrder', func: 'countdistinct', alias: 'poCount'    },
      ]
    });

    // Open POs (not completely invoiced and not deleted)
    const openFilter   = filter ? `${filter} and IsFinallyInvoiced eq false` : 'IsFinallyInvoiced eq false';
    // Pending release — header-level query
    const releaseFilter = this._buildFilter({ dateFrom, dateTo, dateField, extraFilters: { ...extra, ReleaseIsNotCompleted: 'true' }, scopeFilter: scope });
    const releaseApply  = this._buildApply({ aggregations: [{ field: 'NetAmount', func: 'sum', alias: 'total' }, { field: 'PurchaseOrder', func: 'countdistinct', alias: 'cnt' }] });
    // Outstanding invoices
    const invoiceFilter = filter ? `${filter} and InvoiceIsExpected eq true and IsFinallyInvoiced eq false` : 'InvoiceIsExpected eq true and IsFinallyInvoiced eq false';
    // Overdue — scheduled delivery date has passed
    const today         = new Date().toISOString().split('T')[0];
    const overdueFilter = filter ? `${filter} and GoodsReceiptLatestCreationDate lt ${today} and IsCompletelyDelivered eq false` : `GoodsReceiptLatestCreationDate lt ${today} and IsCompletelyDelivered eq false`;
    // Unacknowledged
    const unackFilter   = filter ? `${filter} and IsOrderAcknRqd eq true` : 'IsOrderAcknRqd eq true';

    const [
      totalRes,
      openRes,
      releaseRes,
      invoiceRes,
      overdueRes,
      unackRes
    ] = await Promise.all([
      this._odata4Get('PurchaseOrderItem', { $apply: itemApply, $filter: filter }),
      this._odata4Get('PurchaseOrderItem', { $apply: this._buildApply({ aggregations: [{ field: 'NetAmount', func: 'sum', alias: 'total' }] }), $filter: openFilter }),
      this._odata4Get('PurchaseOrder',     { $apply: releaseApply, $filter: releaseFilter }),
      this._odata4Get('PurchaseOrderItem', { $apply: this._buildApply({ aggregations: [{ field: 'NetAmount', func: 'sum', alias: 'total' }, { field: 'PurchaseOrder', func: 'countdistinct', alias: 'cnt' }] }), $filter: invoiceFilter }),
      this._odata4Get('PurchaseOrderItem', { $apply: this._buildApply({ aggregations: [{ field: 'NetAmount', func: 'sum', alias: 'total' }, { field: 'PurchaseOrder', func: 'countdistinct', alias: 'cnt' }] }), $filter: overdueFilter }),
      this._odata4Get('PurchaseOrderItem', { $apply: this._buildApply({ aggregations: [{ field: 'PurchaseOrder', func: 'countdistinct', alias: 'cnt' }] }), $filter: unackFilter }),
    ]);

    // Cash discount opportunity: sum of (NetAmount * CashDiscount1Percent / 100) for POs with discount
    const discountFilter = filter ? `${filter} and CashDiscount1Percent gt 0` : 'CashDiscount1Percent gt 0';
    const discountRes = await this._odata4Get('PurchaseOrder', {
      $filter: discountFilter,
      $select: 'DownPaymentAmount,CashDiscount1Percent,DownPaymentPercentageOfTotAmt',
    });

    const result = {
      totalNetAmount:          this._pick(totalRes,    'totalNet',  0),
      openPOValue:             this._pick(openRes,     'total',     0),
      pendingReleaseValue:     this._pick(releaseRes,  'total',     0),
      pendingReleaseCount:     this._pick(releaseRes,  'cnt',       0),
      outstandingInvoiceValue: this._pick(invoiceRes,  'total',     0),
      cashDiscountOpportunity: this._calcCashDiscount(discountRes),
      downPaymentExposure:     0,
      overduePOCount:          this._pick(overdueRes,  'cnt',       0),
      overduePOValue:          this._pick(overdueRes,  'total',     0),
      unacknowledgedPOCount:   this._pick(unackRes,    'cnt',       0),
      totalPOCount:            this._pick(totalRes,    'poCount',   0),
      currency:                extra.DocumentCurrency || 'EUR',
    };

    kpiCache.set(cacheKey, result);
    return result;
  }

  async _spendByDimension(req) {
    const { dimension, dateFrom, dateTo, dateField = 'CreationDate', filters = '{}' } = req.data;
    const extra = this._parseFilters(filters);
    const scope = this._buildScopeFilter(req);
    const cacheKey = await this._cacheKey('spendByDim', { dimension, dateFrom, dateTo, dateField, extra }, req);

    const cached = kpiCache.get(cacheKey);
    if (cached && !req.headers?.['x-spend-refresh']) return cached;

    // Determine entity: header-level dims on PurchaseOrder, item-level on PurchaseOrderItem
    const headerDims = new Set(['CompanyCode', 'PurchasingOrganization', 'PurchasingGroup', 'Supplier', 'PurchaseOrderType']);
    const entitySet  = headerDims.has(dimension) ? 'PurchaseOrder' : 'PurchaseOrderItem';
    const amountField = entitySet === 'PurchaseOrder' ? 'PurchaseOrderItem/NetAmount' : 'NetAmount';

    const filter = this._buildFilter({ dateFrom, dateTo, dateField, extraFilters: extra, scopeFilter: scope });
    const apply  = this._buildApply({
      groupBy:      [dimension],
      aggregations: [
        { field: amountField,    func: 'sum',           alias: 'netAmount' },
        { field: 'PurchaseOrder', func: 'countdistinct', alias: 'poCount'  },
      ],
    });

    const raw = await this._odata4Get(entitySet, {
      $apply:   apply,
      $filter:  filter,
      $orderby: 'netAmount desc',
      $top:     50,
    });

    const rows = (raw?.value || []).map(r => ({
      dimensionValue: r[dimension]   || '',
      dimensionLabel: r[dimension]   || '',
      netAmount:      r.netAmount    || 0,
      poCount:        r.poCount      || 0,
      currency:       extra.DocumentCurrency || 'EUR',
    }));

    kpiCache.set(cacheKey, rows);
    return rows;
  }

  async _spendTrend(req) {
    const { dateFrom, dateTo, dateField = 'CreationDate', groupBy = '' } = req.data;
    const scope = this._buildScopeFilter(req);
    const cacheKey = await this._cacheKey('trend', { dateFrom, dateTo, dateField, groupBy }, req);

    const cached = kpiCache.get(cacheKey);
    if (cached && !req.headers?.['x-spend-refresh']) return cached;

    const filter  = this._buildFilter({ dateFrom, dateTo, dateField, scopeFilter: scope });
    const grpDims = [`year(${dateField})`, `month(${dateField})`];
    if (groupBy) grpDims.push(groupBy);

    const apply = this._buildApply({
      groupBy:      grpDims,
      aggregations: [
        { field: 'NetAmount',    func: 'sum',           alias: 'netAmount' },
        { field: 'PurchaseOrder', func: 'countdistinct', alias: 'poCount'  },
      ],
    });

    const raw = await this._odata4Get('PurchaseOrderItem', {
      $apply:   apply,
      $filter:  filter,
      $orderby: `year(${dateField}) asc,month(${dateField}) asc`,
    });

    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const rows = (raw?.value || []).map(r => {
      const y = r[`year_${dateField}`]  ?? r['year']  ?? 0;
      const m = r[`month_${dateField}`] ?? r['month'] ?? 0;
      return {
        year:         y,
        month:        m,
        label:        `${months[m - 1] || '?'} ${y}`,
        netAmount:    r.netAmount   || 0,
        poCount:      r.poCount     || 0,
        currency:     'EUR',
        groupByValue: groupBy ? (r[groupBy] || '') : '',
      };
    });

    kpiCache.set(cacheKey, rows);
    return rows;
  }

  async _topSuppliers(req) {
    const { dateFrom, dateTo, dateField = 'CreationDate', top = 10, filters = '{}' } = req.data;
    const extra = this._parseFilters(filters);
    const scope = this._buildScopeFilter(req);
    const cacheKey = await this._cacheKey('topSuppliers', { dateFrom, dateTo, dateField, top, extra }, req);

    const cached = kpiCache.get(cacheKey);
    if (cached && !req.headers?.['x-spend-refresh']) return cached;

    const filter = this._buildFilter({ dateFrom, dateTo, dateField, extraFilters: extra, scopeFilter: scope });
    const apply  = this._buildApply({
      groupBy:      ['Supplier'],
      aggregations: [
        { field: 'NetAmount',    func: 'sum',           alias: 'netAmount' },
        { field: 'PurchaseOrder', func: 'countdistinct', alias: 'poCount'  },
      ],
    });

    const raw = await this._odata4Get('PurchaseOrderItem', {
      $apply:   apply,
      $filter:  filter,
      $orderby: 'netAmount desc',
      $top:     top,
    });

    const rows  = raw?.value || [];
    const total = rows.reduce((s, r) => s + (r.netAmount || 0), 0);

    const result = rows.map(r => ({
      supplier:     r.Supplier   || '',
      supplierName: r.Supplier   || '', // name lookup not available in PO API without BP API
      netAmount:    r.netAmount  || 0,
      poCount:      r.poCount    || 0,
      sharePercent: total > 0 ? Math.round((r.netAmount / total) * 10000) / 100 : 0,
      currency:     extra.DocumentCurrency || 'EUR',
    }));

    kpiCache.set(cacheKey, result);
    return result;
  }

  async _exportPOItems(req) {
    const { dateFrom, dateTo, dateField = 'CreationDate', filters = '{}', maxRows = 5000 } = req.data;
    const extra = this._parseFilters(filters);
    const scope = await this._buildScopeFilter(req);
    const filter = this._buildFilter({ dateFrom, dateTo, dateField, extraFilters: extra, scopeFilter: scope });

    const raw = await this._odata4Get('PurchaseOrderItem', {
      $filter:  filter,
      $select:  'PurchaseOrder,PurchaseOrderItem,CompanyCode,Plant,PurchasingOrganization,PurchasingGroup,Supplier,MaterialGroup,PurchaseOrderType,NetPriceAmount,NetPriceQuantity,DocumentCurrency,OrderQuantity,PurchaseOrderQuantityUnit,NetAmount,GrossAmount,CreationDate,LastChangeDateTime,IsCompletelyDelivered,IsFinallyInvoiced,ReleaseIsNotCompleted',
      $top:     Math.min(maxRows, 10000),
      $orderby: `${dateField} desc`,
    });

    const rows = raw?.value || [];
    if (!rows.length) return 'No data found for the selected filters.\n';

    const headers = [
      'PO Number','Item','Company Code','Plant','Purch. Org','Purch. Group',
      'Supplier','Material Group','PO Type','Net Amount','Currency',
      'Quantity','UOM','Gross Amount','Creation Date','Last Changed',
      'Fully Delivered','Finally Invoiced','Pending Release'
    ];

    const escape = v => {
      const s = String(v ?? '');
      return s.includes(',') || s.includes('"') || s.includes('\n') ? `"${s.replace(/"/g, '""')}"` : s;
    };

    const lines = [headers.join(',')];
    for (const r of rows) {
      lines.push([
        r.PurchaseOrder, r.PurchaseOrderItem, r.CompanyCode, r.Plant,
        r.PurchasingOrganization, r.PurchasingGroup, r.Supplier, r.MaterialGroup,
        r.PurchaseOrderType, r.NetAmount, r.DocumentCurrency, r.OrderQuantity,
        r.PurchaseOrderQuantityUnit, r.GrossAmount, r.CreationDate,
        r.LastChangeDateTime?.split('T')[0] || '',
        r.IsCompletelyDelivered ? 'Yes' : 'No',
        r.IsFinallyInvoiced     ? 'Yes' : 'No',
        r.ReleaseIsNotCompleted ? 'Yes' : 'No',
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

  // ─── Utilities ─────────────────────────────────────────────────────────────

  _parseFilters(filtersJson) {
    try { return JSON.parse(filtersJson) || {}; } catch { return {}; }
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
};
