// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
using { API_PURCHASEORDER_2 as PO } from './external/API_PURCHASEORDER_2';
/**
 * SpendLens read-only service.
 * All monetary KPIs are sourced from S/4HANA via the S4D_PP destination.
 * Aggregation is delegated to S/4HANA via OData $apply — CAP only acts as proxy + cache.
 * @requires 'authenticated-user' — enforced by XSUAA in production; open in dev mode.
 */
@path: '/spend'
@requires: 'asapio.spendlens.user'
service SpendService {

  // ─── Pass-through views from S/4HANA ─────────────────────────────────────
  // CAP delegates $filter, $orderby, $top, $skip, $apply directly to S/4HANA.

  @readonly
  entity PurchaseOrders         as projection on PO.PurchaseOrder;

  @readonly
  entity PurchaseOrderItems     as projection on PO.PurchaseOrderItem;

  @readonly
  entity AccountAssignments     as projection on PO.PurchaseOrderAccountAssignment;

  // ─── Aggregation endpoints (custom actions) ───────────────────────────────
  // These are called by the OVP KPI cards and charts.
  // Handler builds an $apply query and forwards it to S/4HANA.

  /** Total spend grouped by one dimension (CompanyCode, Plant, PurchasingOrg, etc.) */
  @readonly
  function SpendByDimension(
    dimension  : String,          // 'CompanyCode'|'Plant'|'PurchasingOrg'|'PurchasingGroup'|'Supplier'|'MaterialGroup'
    dateFrom   : Date,
    dateTo     : Date,
    dateField  : String,          // 'CreationDate'|'LastChangeDateTime'
    filters    : String,          // JSON-encoded additional key=value pairs
    search     : String
  ) returns array of SpendByDimensionResult;

  /** Monthly spend trend — grouped by year+month and optionally a second dimension. */
  @readonly
  function SpendTrend(
    dateFrom   : Date,
    dateTo     : Date,
    dateField  : String,
    groupBy    : String,          // optional second grouping dimension
    filters    : String,
    search     : String
  ) returns array of SpendTrendResult;

  /** Top-N suppliers by net spend within date range. */
  @readonly
  function TopSuppliers(
    dateFrom   : Date,
    dateTo     : Date,
    dateField  : String,
    top        : Integer,
    filters    : String,
    search     : String
  ) returns array of SupplierSpendResult;

  /** KPI card values: single-number aggregates used on the OVP. */
  @readonly
  function KpiSummary(
    dateFrom   : Date,
    dateTo     : Date,
    dateField  : String,
    filters    : String,
    search     : String
  ) returns KpiSummaryResult;

  /** Export PO items matching current filters as CSV. Returns CSV text. */
  @readonly
  function ExportPOItems(
    dateFrom   : Date,
    dateTo     : Date,
    dateField  : String,
    filters    : String,
    maxRows    : Integer,
    search     : String
  ) returns String;

  /** Count of currently triggered (active) alerts — for the notification badge. */
  @readonly
  function AlertCount() returns Integer;

  /**
   * Distinct filter dimension values for populating filter dropdowns.
   * Scoped to the given date range so only values with actual POs are returned.
   */
  @readonly
  function FilterValues(
    dateFrom  : Date,
    dateTo    : Date,
    dateField : String   // 'CreationDate'|'LastChangeDateTime'
  ) returns FilterValuesResult;

  // ─── Result types ─────────────────────────────────────────────────────────

  type SpendByDimensionResult {
    dimensionValue  : String;
    dimensionLabel  : String;
    netAmount       : Decimal(18,2);
    poCount         : Integer;
    currency        : String(5);
  }

  type SpendTrendResult {
    year            : Integer;
    month           : Integer;
    label           : String;    // e.g. "Jan 2026"
    netAmount       : Decimal(18,2);
    poCount         : Integer;
    currency        : String(5);
    groupByValue    : String;    // optional second dimension value
  }

  type SupplierSpendResult {
    supplier        : String(10);
    supplierName    : String;
    netAmount       : Decimal(18,2);
    poCount         : Integer;
    sharePercent    : Decimal(5,2);
    currency        : String(5);
    avgLeadDays     : Integer;
  }

  type KpiSummaryResult {
    totalNetAmount          : Decimal(18,2);
    openPOValue             : Decimal(18,2);
    pendingReleaseValue     : Decimal(18,2);
    pendingReleaseCount     : Integer;
    outstandingInvoiceValue : Decimal(18,2);
    cashDiscountOpportunity : Decimal(18,2);
    blockedPOCount          : Integer;
    blockedPOValue          : Decimal(18,2);
    overduePOCount          : Integer;
    overduePOValue          : Decimal(18,2);
    unacknowledgedPOCount   : Integer;
    totalPOCount            : Integer;
    activeSupplierCount     : Integer;
    supplierConcentrationPct: Decimal(5,2);
    fullyInvoicedPct        : Decimal(5,2);
    deliveryCompletionPct   : Decimal(5,2);
    capexAmount             : Decimal(18,2);
    opexAmount              : Decimal(18,2);
    currency                : String(5);
  }

  /** ID + display name pair for supplier/requestor filter entries. */
  type PartnerEntry {
    id   : String;
    name : String;
  }

  type FilterValuesResult {
    companyCodes       : array of String;
    plants             : array of String;
    purchasingOrgs     : array of String;
    purchasingGroups   : array of String;
    materialGroups     : array of String;
    purchaseOrderTypes : array of String;
    suppliers          : array of PartnerEntry;
    requestors         : array of PartnerEntry;
  }

  /** Current destination name, connection status, and S/4 API request counters. */
  @readonly
  function SystemInfo() returns SystemInfoResult;

  type SystemInfoResult {
    destinationName     : String;
    sapClient           : String;
    status              : String;   // 'connected' | 'error' | 'unknown'
    requestCountSession : Integer;
    requestCountToday   : Integer;
  }

  /**
   * Merged PO header + item data for the PO Monitor view.
   * Uses the same raw data cache as KpiSummary — no separate S/4 fetch needed.
   * Returns JSON-encoded array of merged rows (header fields + aggregated item fields).
   */
  @readonly
  function POMonitorRows(
    dateFrom  : Date,
    dateTo    : Date,
    dateField : String,
    filters   : String,
    search    : String
  ) returns String;
}
