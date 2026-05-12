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

# Create your local S/4HANA connection file (see S/4HANA API Connection below)
# Then start with hot-reload:
cds watch
```

Open **http://localhost:4004/app/spendlens** — no login required in dev mode.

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
│  AlertService                              │  only  │
│  AdminService                              │        │
│       │ OData v4 / HTTP                    │        │
└───────┼────────────────────────────────────┘        │
        │                                             │
        ▼                             ┌───────────────┘
  S/4HANA On-Premise              Only on cache miss
  API_PURCHASEORDER_2
```

SpendLens acts **purely as a proxy and aggregation layer**. No spend data is ever written to the local database. All analytics are computed in Node.js memory from raw PO data fetched live from S/4HANA.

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

Create `default-env.json` in the project root (gitignored). This file supplies the S/4HANA destination for hybrid mode:

```json
{
  "destinations": [
    {
      "name": "S4D",
      "url": "https://<s4hana-host>:<port>",
      "username": "<sap-username>",
      "password": "<sap-password>",
      "authentication": "BasicAuthentication"
    }
  ]
}
```

Replace `<s4hana-host>`, `<port>`, `<sap-username>`, and `<sap-password>` with your system values. The username needs S/4HANA authorizations as described in [S/4HANA API Connection](#s4hana-api-connection).

### 3. Start the application

```bash
# Pure mock mode — no S/4HANA connection required
cds watch

# Hybrid mode — connects to real S/4HANA via default-env.json
cds watch --profile hybrid
```

App URL: **http://localhost:4004/app/spendlens**

> In `cds watch` mode, all authentication (`@requires`) annotations are bypassed — every endpoint is accessible without credentials.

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

The connecting SAP user (technical service user or end user depending on auth mode) needs the following **authorization objects**:

| Authorization Object | Field | Value | Purpose |
|---|---|---|---|
| `M_BEST_BSA` | `BSART` | `*` | Purchase Order document type |
| `M_BEST_EKG` | `EKGRP` | `*` | Purchasing group |
| `M_BEST_EKO` | `EKORG` | `*` | Purchasing organisation |
| `M_BEST_WRK` | `WERKS` | `*` | Plant |
| `S_SERVICE` | `SRV_NAME` | `API_PURCHASEORDER_2_0001` | API access |
| `S_SCOPE` | `SCOPE_ID` | `PURCHASEORDER_0001` | OData scope (S/4HANA 2021+) |

> Restrict `*` (all values) to specific org units (CompanyCode, Plant, etc.) if you want to limit data scope at the SAP authorization level. SpendLens also supports its own org-unit scoping at the application layer (see [User Roles & Authorization](#user-roles--authorization)).

**Minimum S/4HANA release:** OP 1909 / CE 2011 (API_PURCHASEORDER_2 availability).

### BTP Destination setup

In production, SpendLens connects to S/4HANA via a **BTP Destination**. Configure the destination in BTP Cockpit → Connectivity → Destinations:

| Property | Value |
|---|---|
| Name | `S4D_PP` (default — configurable in SpendLens Settings) |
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

### Basic Authentication (per-user SAP credentials)

Each SpendLens user's BTP session forwards their own SAP username and password.

**BTP Destination configuration:**

```
Authentication: BasicAuthentication
User: (leave empty — forwarded from the browser session)
Password: (leave empty)
```

**When to use:** Simple deployments or development, when users have individual SAP accounts.

---

### Principal Propagation (SSO — recommended for production)

The user's BTP identity is forwarded transparently to S/4HANA. No SAP credentials are entered by the user.

**BTP Destination configuration:**

```
Authentication: PrincipalPropagation
Proxy Type: OnPremise
```

**Additional setup required:**
- Cloud Connector with **System Mapping** and Principal Propagation enabled
- BTP subaccount trust configured for the S/4HANA system
- Matching user attributes between the identity provider and S/4HANA

**When to use:** Production BTP deployments with a corporate identity provider. Recommended for enterprise rollouts.

---

## User Roles & Authorization

Authorization is handled entirely by **BTP XSUAA**. SpendLens does not maintain its own user directory — user identity and role assignment are managed in BTP Cockpit.

In production (`auth: xsuaa`), BTP XSUAA validates the JWT on every request. Three role collections are pre-defined:

| BTP Role Collection | Included Scopes | Can do |
|---|---|---|
| **SpendLens Viewer** | `View` | Access all dashboards, analytics, PO Monitor, Suppliers, Alerts (read-only) |
| **SpendLens Manager** | `View` + `Manage` | All of the above + create, edit, and delete spend limit alerts |
| **SpendLens Administrator** | `View` + `Manage` + `Admin` | All of the above + Settings, connection test, audit log |

### Assigning roles in BTP Cockpit

1. Open **BTP Cockpit → Subaccount → Security → Role Collections**
2. Find the desired role collection (`SpendLens Viewer`, `SpendLens Manager`, or `SpendLens Administrator`)
3. Click the role collection → **Edit → Users tab → Add User**
4. Enter the user's email and identity provider
5. Save — the user's next login picks up the new role

> Roles are enforced by CAP's built-in XSUAA integration. The `@requires` annotations in `srv/*.cds` map directly to scopes: `SpendService` requires `View`; `AlertService` write operations require `Manage`; `ConfigService` writes and `AdminService` require `Admin`.

### Service-level authorization summary

| CAP Service | Endpoint | Requires |
|---|---|---|
| `SpendService /spend` | All functions | `View` scope |
| `AlertService /alerts` | Alert READ, AlertHistory | `View` scope |
| `AlertService /alerts` | Alert CRUD, EvaluateAlerts, DismissAlert | `Manage` scope |
| `ConfigService /config` | Config READ | `View` scope |
| `ConfigService /config` | Config WRITE, TestConnection, ListDestinations | `Admin` scope |
| `AdminService /admin` | All endpoints | `Admin` scope |

---

## Role Management (BTP Cockpit)

Navigate to **Roles** (bottom of the side navigation) for a reference of the SpendLens role hierarchy and instructions for assigning roles in BTP Cockpit. No configuration is stored in SpendLens itself — role assignment is exclusively managed in BTP.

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
cf deploy mta_archives/cap-spend-app_5.1.1.mtar
```

The `mta.yaml` binds three services automatically:
- `cap-spend-app-auth` — XSUAA (created from `xs-security.json`)
- `cap-spend-app-db` — SAP HANA HDI container
- `cap-spend-app-destination` — BTP Destination Service

### 4. Configure the S/4HANA destination

After deployment, create the destination in BTP Cockpit → Connectivity → Destinations:

```
Name:             S4D_PP
Type:             HTTP
URL:              https://<s4hana-host>:<port>
Proxy Type:       OnPremise    (or Internet for cloud)
Authentication:   PrincipalPropagation   (or BasicAuthentication)
```

### 5. First login — assign Admin role

After the app is deployed and accessible:

1. Open the app URL (available in the BTP Cockpit under your CF application)
2. You will be prompted to log in with your BTP identity provider
3. If you see a `403 Forbidden` error, assign yourself the **SpendLens Administrator** role collection in BTP Cockpit → Security → Role Collections
4. Log out and log in again for the role to take effect

### 6. Configure the connection in SpendLens

1. Navigate to **Settings**
2. Under **System Connection**, enter the destination name (e.g. `S4D_PP`) or select it from the discovered list
3. Click **Test Connection** to verify
4. Click **Save Configuration**

### Environment variables (optional overrides)

| Variable | Default | Description |
|---|---|---|
| `PORT` | `4004` | HTTP port |

---

## Services & API Reference

All services are OData v4. In development, available at `http://localhost:4004`.

### SpendService (`/spend`) — `@requires: authenticated-user`

| Endpoint | Type | Description |
|---|---|---|
| `KpiSummary(dateFrom, dateTo, dateField, filters)` | Function | 12 KPI aggregates (total spend, open PO value, overdue, pending release, etc.) |
| `SpendByDimension(dimension, dateFrom, ...)` | Function | Net spend grouped by one dimension |
| `SpendTrend(dateFrom, dateTo, ...)` | Function | Monthly spend totals |
| `TopSuppliers(dateFrom, dateTo, top, ...)` | Function | Top N suppliers by spend |
| `FilterValues(dateFrom, dateTo, dateField)` | Function | Available filter dropdown values for the selected date range |
| `ExportPOItems(dateFrom, ..., maxRows)` | Function | CSV export of PO items |
| `POMonitorRows(dateFrom, ..., filters)` | Function | Merged PO header + item rows for the PO Monitor table |
| `SystemInfo()` | Function | Destination status + API call counters |
| `PurchaseOrders` | Entity | Pass-through read of S/4 PO headers |
| `PurchaseOrderItems` | Entity | Pass-through read of S/4 PO items |

**Function parameter encoding (OData v4 path parameters):**

```
/spend/KpiSummary(dateFrom=2025-01-01,dateTo=2025-03-31,dateField='CreationDate',filters='')
```

Date parameters use bare `YYYY-MM-DD` format. String parameters are single-quoted with internal `'` escaped as `''`.

### ConfigService (`/config`) — Admin write

| Endpoint | Type | Access | Description |
|---|---|---|---|
| `Config` | Entity | READ: all / WRITE: Admin | Connection settings singleton |
| `TestConnection(...)` | Action | Admin | Validates S/4HANA connectivity |
| `ListDestinations()` | Action | Admin | Returns available BTP destinations |

### AlertService (`/alerts`) — `@requires: authenticated-user`

| Endpoint | Type | Description |
|---|---|---|
| `Alerts` | Entity (CRUD) | Threshold alert definitions |
| `AlertHistory` | Entity (read) | Breach log |
| `EvaluateAlerts()` | Action | Manually trigger alert evaluation |
| `DismissAlert(alertId)` | Action | Reset triggered alert |

### AdminService (`/admin`) — `@requires: Admin`

Intentionally empty — authorization is delegated entirely to BTP XSUAA. The service exists so CAP enforces the `Admin` scope gate; no entities or actions are exposed.

---

## Frontend Views

| View | Route | Description |
|---|---|---|
| Dashboard | `/` | 15+ KPI tiles with delta vs. prior period; CapEx/OpEx tiles; spend trend chart; top suppliers; Spend Rankings. Tile 🔔 buttons set upper/lower limits — breaches shown in alert strip. |
| Analytics | `#analytics` | Spend by any dimension (including CapEx/OpEx) with optional prior-period compare. Chart bars and table rows drill to PO Monitor or Suppliers view. |
| PO Monitor | `#po-monitor` | Full PO list with tabs (All / Overdue / Pending Release / Unacknowledged / Blocked / Not Invoiced); sort; pagination; CSV export. Row click opens PO detail slide-in with line items. |
| Suppliers | `#suppliers` | Top suppliers ranked by spend. Supplier detail: spend trend, KPIs (incl. CapEx/OpEx), recent POs, on-time delivery. PO rows link to PO Monitor detail. |
| Spend Limits | `#alerts` | All configured KPI limits in one table; breach history log. Limits are set via the 🔔 button on Dashboard KPI tiles. Supports upper and lower thresholds per metric, with optional auto-refresh interval. |
| Settings | `#settings` | Authentication mode, system connection, deep link config, CapEx/OpEx classification rules, org-unit display labels. |
| Roles | `#admin` | BTP role hierarchy reference and assignment instructions. |

**Shared filter bar** (visible on all views except Settings, Alerts, Roles):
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
| `PurchaseOrder` | `PurchaseOrder`, `CreationDate`, `LastChangeDateTime`, `CompanyCode`, `PurchasingOrganization`, `PurchasingGroup`, `Supplier`, `PurchaseOrderType`, `ReleaseIsNotCompleted`, `DocumentCurrency`, `CashDiscount1Percent`, `CashDiscount1Days`, `NetPaymentDays` | KPIs, trends, analytics, filter values |
| `PurchaseOrder/_SupplierAddress` | `OrganizationName1` | Supplier display names (inline expand — no extra API call) |
| `PurchaseOrderItem` | `PurchaseOrder`, `NetAmount`, `GrossAmount`, `DocumentCurrency`, `InvoiceIsExpected`, `IsFinallyInvoiced`, `IsCompletelyDelivered`, `IsOrderAcknRqd`, `GoodsReceiptLatestCreationDate`, `Plant`, `MaterialGroup`, `RequisitionerName`, `PurchaseOrderItemText`, `AccountAssignmentCategory` | KPI aggregations, PO Monitor item data, CapEx/OpEx classification |

SpendLens does **not** access: FI/CO entities, MM material master, HR data, contracts, scheduling agreements, or any SAP module outside of MM/Purchasing.

---

## Data Storage & Caching

### What is stored in the database

SpendLens **never persists spend data**. The local database (SQLite in dev, SAP HANA Cloud in production) stores only:

| Entity | Purpose | Sensitive? |
|---|---|---|
| `AppConfig` | Connection settings, auth mode, destination name, encrypted service password, CapEx category rules, org-unit display labels | `servicePassword` — AES-256-GCM encrypted |
| `AppUser` | App users (service auth mode only) | `passwordHash` — scrypt hash, not reversible |
| `AppUserRole` | Role assignments | No |
| `AppUserScope` | Org-unit scope restrictions | Dimension values only (e.g. `CompanyCode=1000`) |
| `SpendAlert` | Alert threshold definitions | `threshold` value — no actual spend amounts |
| `SpendAlertHistory` | Breach log: actual KPI value at evaluation time | `actualValue` at breach (single decimal number) |
| `AppSession` | Short-lived session tokens (service auth mode) | `ipAddress` |

### In-memory caches

| Cache | TTL | Scope | Contents |
|---|---|---|---|
| `rawDataCache` (headers) | 24 h | Per user + date range | Raw PO header rows from S/4HANA (bypassed by Refresh button) |
| `rawDataCache` (items) | 24 h | Global | Raw PO item rows (all time, bypassed by Refresh button) |
| `kpiCache` | 5 min | Per user + filter hash | Aggregated KPI/analytics results |
| `cfgCache` | 30 s | Global | AppConfig row |

All caches are in-process memory — lost on restart or redeployment. Bypass with the **⟳ Refresh** button in the header (sends `x-spend-refresh: true` header).

---

## Running Tests

```bash
npm test                                           # All unit tests (342+)
npx jest test/spend-service-filters.test.js        # Filter/aggregation logic
npx jest test/date-helper.test.js                  # Date preset resolution
npx jest test/filter-utils.test.js                 # Frontend filter utilities

npm run test:e2e                                   # Playwright E2E (requires: cds watch running)
npm run test:e2e:ui                                # Playwright UI mode (interactive)
```

Unit tests require no CDS runtime, database, or network connection. E2E tests run against a live local server with mocked API responses.
