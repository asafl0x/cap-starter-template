# SpendLens

Procurement spend intelligence for SAP S/4HANA. A CAP Node.js application that proxies and visualises Purchase Order data from S/4HANA's `API_PURCHASEORDER_2` OData v4 service.

---

## Table of Contents

1. [Quick Start](#quick-start)
2. [Architecture Overview](#architecture-overview)
3. [Prerequisites](#prerequisites)
4. [Local Development](#local-development)
5. [S/4HANA API Connection](#s4hana-api-connection)
6. [Authentication Modes](#authentication-modes)
7. [User Roles & Authorization](#user-roles--authorization)
8. [Deployment to BTP](#deployment-to-btp)
9. [Services & API Reference](#services--api-reference)
10. [Frontend Views](#frontend-views)
11. [Data Sources](#data-sources)
12. [Data Storage & Caching](#data-storage--caching)
13. [Running Tests](#running-tests)

---

## Quick Start

```bash
git clone <repo>
cd cap-spend-app
npm install

# Create your local S/4HANA connection file (see Local Development below)
# Then start with hot-reload in hybrid mode:
cds watch --profile hybrid
```

Open **http://localhost:4004/app/spendlens** — no login prompt in dev mode.

> `cds watch` without `--profile hybrid` starts the server but has no S/4HANA connection — all data views will be empty. Always use `--profile hybrid` for real data.

---

## Architecture Overview

```
Browser (SAPUI5)
      │  AJAX — OData v4 functions
      ▼
┌─────────────────────────────────────────────────────┐
│  CAP Node.js  (BTP Cloud Foundry)                   │
│                                                     │
│  SpendService   ── rawDataCache (24 h) ────┐        │
│  ConfigService                             │ memory │
│  AlertService                             │  only  │
│  DestinationBrowserService                 │        │
│       │ SAP Cloud SDK executeHttpRequest   │        │
└───────┼────────────────────────────────────┘        │
        │                                             │
        ▼                             ┌───────────────┘
  S/4HANA On-Premise              Only on cache miss
  API_PURCHASEORDER_2
```

SpendLens acts **purely as a proxy and aggregation layer**. No spend data is ever written to the local database. All analytics are computed in Node.js memory from raw PO data fetched from S/4HANA via SAP Cloud SDK `executeHttpRequest`.

---

## Prerequisites

### For local development

| Requirement | Notes |
|---|---|
| Node.js ≥ 18 | |
| `@sap/cds-dk` v9 | `npm i -g @sap/cds-dk` |
| Access to an S/4HANA system | On-premise or BTP-connected |

### For BTP deployment

| Requirement | Notes |
|---|---|
| SAP BTP subaccount | Cloud Foundry environment enabled |
| Cloud Foundry CLI (`cf`) | With MTA plugin: `cf install-plugin multiapps` |
| SAP HANA Cloud instance | In the same subaccount/space |
| BTP Destination Service | For S/4HANA connectivity |
| BTP XSUAA service | For authentication (created automatically via `mta.yaml`) |

---

## Local Development

### 1. Install dependencies

```bash
npm install
```

### 2. Create `default-env.json`

Create `default-env.json` in the project root (gitignored). This file supplies S/4HANA destinations for hybrid mode and is the single source of truth for local credentials:

```json
{
  "destinations": [
    {
      "name": "S4D_LOCAL",
      "url": "https://<s4hana-host>:<port>",
      "Authentication": "BasicAuthentication",
      "ProxyType": "OnPremise",
      "username": "<sap-username>",
      "password": "<sap-password>"
    }
  ]
}
```

Replace `<s4hana-host>`, `<port>`, `<sap-username>`, and `<sap-password>` with your system values. Multiple destinations can be listed; the active one is selected in **Settings → System Connection**.

The destination name configured in Settings defaults to `S4D_LOCAL` on a fresh install.

### 3. Start the application

```bash
# Hybrid mode — connects to real S/4HANA via default-env.json (recommended)
cds watch --profile hybrid
```

App URL: **http://localhost:4004/app/spendlens**

> In `cds watch` mode, all `@requires` annotations are bypassed — every endpoint is accessible without credentials.

### 4. Available commands

```bash
npm test                   # Run all unit tests (no S/4 connection needed)
npm run test:e2e           # Playwright end-to-end tests (requires running server)
npm run test:e2e:ui        # Playwright UI mode
```

---

## S/4HANA API Connection

SpendLens reads purchase order data from the standard S/4HANA OData v4 service:

```
/sap/opu/odata4/sap/api_purchaseorder_2/srvd_a2x/sap/purchaseorder/0001
```

### Required S/4HANA authorizations

The SAP user (end user via Principal Propagation, or the technical user defined in the BTP Destination for Basic Authentication) needs the following **authorization objects**:

| Authorization Object | Field | Value | Purpose |
|---|---|---|---|
| `M_BEST_BSA` | `BSART` | `*` | Purchase Order document type |
| `M_BEST_EKG` | `EKGRP` | `*` | Purchasing group |
| `M_BEST_EKO` | `EKORG` | `*` | Purchasing organisation |
| `M_BEST_WRK` | `WERKS` | `*` | Plant |
| `S_SERVICE` | `SRV_NAME` | `API_PURCHASEORDER_2_0001` | API access |
| `S_SCOPE` | `SCOPE_ID` | `PURCHASEORDER_0001` | OData scope (S/4HANA 2021+) |

> Restrict `*` (all values) to specific org units (CompanyCode, Plant, etc.) to limit data scope at the SAP authorization layer.

**Minimum S/4HANA release:** OP 1909 / CE 2011 (API_PURCHASEORDER_2 availability).

### BTP Destination setup

In production, SpendLens connects to S/4HANA via a **BTP Destination**. Configure the destination in BTP Cockpit → Connectivity → Destinations:

| Property | Value |
|---|---|
| Name | Any name — configurable in SpendLens Settings |
| Type | `HTTP` |
| URL | `https://<s4hana-host>:<port>` |
| Proxy Type | `OnPremise` (for on-premise via Cloud Connector) or `Internet` |
| Authentication | See [Authentication Modes](#authentication-modes) |

For on-premise S/4HANA, you also need a **Cloud Connector** configured to expose the S/4HANA host and the OData service path.

### Connection test

After configuring the destination, use **Settings → Test Connection** in SpendLens to verify connectivity. The test calls `$metadata` on the OData service and reports the HTTP response code and response time.

---

## Authentication Modes

Authentication to S/4HANA is configured entirely in the **BTP Destination** — SpendLens does not store or manage SAP credentials. In SpendLens Settings, you only specify the destination name; the destination itself defines the auth type, URL, and credentials.

### Basic Authentication

A fixed SAP technical user's credentials are stored in the BTP Destination. All SpendLens users share the same SAP identity.

**BTP Destination configuration:**

```
Authentication: BasicAuthentication
User:           <sap-technical-user>
Password:       <password>
```

**When to use:** Simple deployments, development, or when a shared read-only SAP service account is acceptable.

---

### Principal Propagation (SSO — recommended for production)

The user's BTP identity is forwarded transparently to S/4HANA. No SAP credentials are entered by the user.

**BTP Destination configuration:**

```
Authentication: PrincipalPropagation
Proxy Type:     OnPremise
```

**Additional setup required:**
- Cloud Connector with **System Mapping** and Principal Propagation enabled
- BTP subaccount trust configured for the S/4HANA system
- Matching user attributes between the identity provider and S/4HANA

**When to use:** Production BTP deployments with a corporate identity provider. Recommended for enterprise rollouts.

---

## User Roles & Authorization

Authorization is handled entirely by **BTP XSUAA**. SpendLens uses a single role:

| BTP Role Collection | Can do |
|---|---|
| **SpendLens User** | Full access to all dashboards, analytics, PO Monitor, Suppliers, Alerts (CRUD), Settings, and audit log |

### Assigning roles in BTP Cockpit

1. Open **BTP Cockpit → Subaccount → Security → Role Collections**
2. Find **SpendLens User**
3. Click the role collection → **Edit → Users tab → Add User**
4. Enter the user's email and identity provider
5. Save — the user's next login picks up the role

### Local development

In `cds watch` / `cds watch --profile hybrid`, mocked auth is active. All requests are automatically granted the `asapio.spendlens.user` role — no login required.

---

## Deployment to BTP

### 1. Prerequisites check

```bash
cf login -a https://api.cf.<region>.hana.ondemand.com
cf target -o <your-org> -s <your-space>
```

Verify you have at least one of each:
- SAP HANA Cloud service instance (plan `hdi-shared`)
- BTP Destination Service instance (plan `lite`)

### 2. Configure `xs-security.json`

The `xs-security.json` file in the project root defines the XSUAA application. The `xsappname` must be unique within your BTP subaccount. Edit it if needed:

```json
{
  "xsappname": "cap-spend-app",
  "tenant-mode": "dedicated",
  ...
}
```

### 3. Build and deploy

```bash
# Install MTA build tool (once)
npm install -g mbt

# Build the MTA archive
mbt build

# Deploy (creates/updates all BTP services automatically)
cf deploy mta_archives/cap-spend-app_5.2.0.mtar
```

The `mta.yaml` binds three services automatically:
- `cap-spend-app-auth` — XSUAA (created from `xs-security.json`)
- `cap-spend-app-db` — SAP HANA HDI container
- `cap-spend-app-destination` — BTP Destination Service

### 4. Configure the S/4HANA destination

After deployment, create the destination in BTP Cockpit → Connectivity → Destinations:

```
Name:             <your-destination-name>
Type:             HTTP
URL:              https://<s4hana-host>:<port>
Proxy Type:       OnPremise    (or Internet for cloud)
Authentication:   PrincipalPropagation   (or BasicAuthentication)
```

### 5. First login — assign the User role

After the app is deployed and accessible:

1. Open the app URL (available in BTP Cockpit under your CF application)
2. You will be prompted to log in with your BTP identity provider
3. If you see a `403 Forbidden` error, assign yourself the **SpendLens User** role collection in BTP Cockpit → Security → Role Collections
4. Log out and log in again for the role to take effect

### 6. Configure the connection in SpendLens

1. Navigate to **Settings**
2. Under **System Connection**, enter or select the destination name
3. Click **Test Connection** to verify
4. Click **Save**

### Environment variables (optional overrides)

| Variable | Default | Description |
|---|---|---|
| `PORT` | `4004` | HTTP port |

---

## Services & API Reference

All services are OData v4. In development, available at `http://localhost:4004`.

All services require the role `asapio.spendlens.user`. In production this is enforced by BTP XSUAA; in local dev all requests are automatically granted this role.

### SpendService (`/spend`)

| Endpoint | Type | Description |
|---|---|---|
| `KpiSummary(dateFrom, dateTo, dateField, filters, search)` | Function | 17 KPI aggregates — total spend, open PO value, CapEx/OpEx, overdue, pending release, etc. |
| `SpendByDimension(dimension, dateFrom, dateTo, dateField, filters, search)` | Function | Net spend grouped by one dimension (including CapEx/OpEx virtual dimension) |
| `SpendTrend(dateFrom, dateTo, dateField, groupBy, filters, search)` | Function | Monthly spend totals |
| `TopSuppliers(dateFrom, dateTo, dateField, top, filters, search)` | Function | Top N suppliers by spend |
| `FilterValues(dateFrom, dateTo, dateField)` | Function | Available filter dropdown values for the selected date range |
| `ExportPOItems(dateFrom, dateTo, dateField, filters, maxRows, search)` | Function | CSV export of PO items |
| `POMonitorRows(dateFrom, dateTo, dateField, filters, search)` | Function | Merged PO header + item rows for the PO Monitor table |
| `AlertCount()` | Function | Count of currently triggered alerts (used for header badge) |
| `SystemInfo()` | Function | Destination status + API call counters |
| `PurchaseOrders` | Entity | Pass-through read of S/4 PO headers |
| `PurchaseOrderItems` | Entity | Pass-through read of S/4 PO items |
| `AccountAssignments` | Entity | Pass-through read of S/4 PO account assignments |

**Function parameter encoding (OData v4 path parameters):**

```
/spend/KpiSummary(dateFrom=2025-01-01,dateTo=2025-03-31,dateField='CreationDate',filters='',search='')
```

Date parameters use bare `YYYY-MM-DD` format. String parameters are single-quoted with internal `'` escaped as `''`.

### ConfigService (`/config`)

| Endpoint | Type | Description |
|---|---|---|
| `Config` | Entity (READ/WRITE) | Connection settings singleton (destination name, OData path, CapEx categories, org-unit labels, deep-link config) |
| `TestConnection(destinationName, odataPath)` | Action | Validates S/4HANA connectivity — calls `$metadata` and a live entity probe |
| `TestBtpAvailability()` | Action | Checks whether BTP Destination Service is reachable |
| `ListDestinations()` | Action | Lists destinations from `default-env.json` (local) or BTP Destination Service |
| `ReadLocalDestinations()` | Action | Returns raw `default-env.json` destinations array |
| `WriteLocalDestinations(content)` | Action | Writes updated destinations array back to `default-env.json` |

### AlertService (`/alerts`)

| Endpoint | Type | Description |
|---|---|---|
| `Alerts` | Entity (CRUD) | Spend limit definitions — dimension, metric, threshold, period, auto-refresh interval |
| `AlertHistory` | Entity (read) | Breach log — actual value at each evaluation |
| `EvaluateAlerts()` | Action | Manually trigger evaluation of all active alerts against live data |
| `DismissAlert(alertId)` | Action | Reset a triggered alert |

### DestinationBrowserService (`/destination-browser`)

| Endpoint | Type | Description |
|---|---|---|
| `AvailableDestinations` | Entity (read) | All HTTP destinations from `default-env.json` or BTP Destination Service |
| `getAvailableDestinations()` | Function | Equivalent read via function call |

---

## Frontend Views

| View | Route | Description |
|---|---|---|
| Dashboard | `/` | 15+ KPI tiles with delta vs. prior period; CapEx/OpEx tiles; spend trend chart; top suppliers; Spend Rankings. Tile 🔔 buttons set upper/lower limits — breaches shown in alert strip. |
| Analytics | `#analytics` | Spend by any dimension (including CapEx/OpEx) with optional prior-period compare. Chart bars and table rows drill to PO Monitor or Suppliers view. |
| PO Monitor | `#po-monitor` | Full PO list with tabs (All / Overdue / Pending Release / Unacknowledged / Blocked / Not Invoiced); sort; pagination; CSV export. Row click opens PO detail slide-in with line items and account assignments. |
| Suppliers | `#suppliers` | Top suppliers ranked by spend. Supplier detail: spend trend, KPIs (incl. CapEx/OpEx), recent POs, on-time delivery. PO rows link to PO Monitor detail. |
| Spend Limits | `#alerts` | All configured KPI limits in one table; breach history log. Limits are set via the 🔔 button on Dashboard KPI tiles. Supports upper and lower thresholds per metric, with optional auto-refresh interval. |
| Settings | `#settings` | **Connection** tab — destination selector, basic-auth test credentials, local destinations editor, connection test; **User** tab — deep-link config, CapEx/OpEx classification rules, org-unit display labels. |
| Roles | `#admin` | BTP role hierarchy reference and assignment instructions. |
| Audit Log | `#audit` | Immutable log of all Settings changes, connection tests, and alert operations. |

**Shared filter bar** (visible on all views except Settings, Alerts, Roles, Audit):
- Date range preset selector or custom from/to dates
- Date field: Creation Date or PO Date
- Dimension filters: Company Code, Plant, Purchasing Org, Purchasing Group, Material Group, PO Type, Supplier, Requestor
- Active filters shown as removable chips
- Named filter presets (saved to `localStorage`)

**Drilldown navigation:** All clickable elements navigate contextually:
- KPI tiles → PO Monitor with matching tab pre-selected
- Top Suppliers chart bars / table rows → Suppliers view with supplier pre-selected
- Analytics table rows (Supplier dimension) → Suppliers view
- Analytics table rows (other dimensions) → PO Monitor filtered by that dimension
- Spend Rankings rows → Suppliers (Supplier) or PO Monitor (other dims)
- PO Monitor supplier names → Suppliers view
- Suppliers PO table `›` icon → PO Monitor with detail panel auto-opened

**Export:** Every view has a ⎙ Print button (browser print/PDF). Dashboard and Analytics additionally offer ↓ PPTX (PptxGenJS — generates a slide deck with KPI tiles, charts as images, and detail tables).

---

## Data Sources

### S/4HANA OData v4 — API_PURCHASEORDER_2

| Entity | Fields Fetched | Purpose |
|---|---|---|
| `PurchaseOrder` | `PurchaseOrder`, `PurchaseOrderDate`, `CreationDate`, `LastChangeDateTime`, `CreatedByUser`, `CompanyCode`, `PurchasingOrganization`, `PurchasingGroup`, `Supplier`, `PurchaseOrderType`, `ReleaseIsNotCompleted`, `DocumentCurrency`, `CashDiscount1Percent`, `CashDiscount1Days`, `NetPaymentDays`, `PurchasingProcessingStatus` | KPIs, trends, analytics, filter values |
| `PurchaseOrder/_SupplierAddress` | `OrganizationName1`, `StreetName`, `PostalCode`, `CityName`, `Country` | Supplier display names and addresses (inline expand) |
| `PurchaseOrderItem` | `PurchaseOrder`, `PurchaseOrderItem`, `NetAmount`, `DocumentCurrency`, `InvoiceIsExpected`, `IsFinallyInvoiced`, `IsCompletelyDelivered`, `IsOrderAcknRqd`, `GoodsReceiptLatestCreationDate`, `Plant`, `MaterialGroup`, `RequisitionerName`, `PurchaseOrderItemText`, `AccountAssignmentCategory`, `ProfitCenter` | KPI aggregations, PO Monitor item data, CapEx/OpEx classification |
| `PurchaseOrderAccountAssignment` | `PurchaseOrder`, `PurchaseOrderItem`, `AccountAssignmentNumber`, `CostCenter`, `GLAccount`, `ProfitCenter`, `WBSElement`, `Quantity` | PO detail slide-in account assignment data |

SpendLens does **not** access: FI/CO entities, MM material master, HR data, contracts, scheduling agreements, or any SAP module outside of MM/Purchasing.

---

## Data Storage & Caching

### What is stored in the database

SpendLens **never persists spend data**. The local database (SQLite in dev, SAP HANA Cloud in production) stores only:

| Entity | Purpose | Sensitive? |
|---|---|---|
| `AppConfig` | Connection settings, destination name, CapEx/OpEx classification rules, org-unit display labels, deep link config | No sensitive data — credentials are in the BTP destination or `default-env.json` |
| `SpendAlert` | Alert threshold definitions | `threshold` value — no actual spend amounts |
| `SpendAlertHistory` | Breach log: actual KPI value at evaluation time | `actualValue` at breach (single decimal number) |
| `AuditLog` | Immutable record of config changes, connection tests, alert operations | Actor user ID + changed field names and values |

### In-memory caches

| Cache | TTL | Scope | Contents |
|---|---|---|---|
| `rawDataCache` (headers) | 24 h | Shared + date range | Raw PO header rows from S/4HANA |
| `rawDataCache` (items) | 24 h | Global | Raw PO item rows (all time) |
| `kpiCache` | 5 min | Shared + filter hash | Aggregated KPI/analytics results |
| `cfgCache` | 30 s | Global | AppConfig row |

All caches are in-process memory — lost on restart or redeployment. Bypass with the **⟳ Refresh** button in the header (sends `x-spend-refresh: true` header).

---

## Running Tests

```bash
npm test                                           # All unit tests
npx jest test/spend-service-filters.test.js        # Filter/aggregation logic
npx jest test/date-helper.test.js                  # Date preset resolution
npx jest test/filter-utils.test.js                 # Frontend filter utilities

npm run test:e2e                                   # Playwright E2E (requires: cds watch running)
npm run test:e2e:ui                                # Playwright UI mode (interactive)
```

Unit tests require no CDS runtime, database, or network connection. E2E tests run against a live local server with mocked API responses.
