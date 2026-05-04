# SpendLens

**Procurement Spend Intelligence for SAP S/4HANA**

A zero-config CAP Node.js application that gives CPOs, CFOs and Procurement Managers real-time spend visibility and alerting — powered exclusively by the SAP Purchase Order OData v4 API (`API_PURCHASEORDER_2`). No S/4HANA customising, no BW queries, no complex report configuration.

---

## Contents

1. [Architecture Overview](#architecture-overview)
2. [Prerequisites](#prerequisites)
3. [S/4HANA Backend Setup](#s4hana-backend-setup)
4. [BTP Setup (Production)](#btp-setup-production)
5. [Local Development Setup](#local-development-setup)
6. [Authentication Modes](#authentication-modes)
7. [Connection Setup UI](#connection-setup-ui)
8. [Running the App](#running-the-app)
9. [Project Structure](#project-structure)
10. [KPI Reference](#kpi-reference)
11. [Alert System](#alert-system)
12. [Deployment (BTP CF)](#deployment-btp-cf)
13. [Troubleshooting](#troubleshooting)

---

## Architecture Overview

```
Browser (SAPUI5 Freestyle)
        │
        ▼
CAP Node.js (BTP Cloud Foundry)
  ├── SpendService     → aggregation, KPIs, caching
  ├── AlertService     → threshold alerts, polling
  └── ConfigService    → connection & auth setup
        │
        ▼ BTP Destination: S4D_PP
        │
        ▼
SAP S/4HANA (on-premise or Cloud PE)
  └── API_PURCHASEORDER_2  (OData v4)
      /sap/opu/odata4/sap/api_purchaseorder_2/srvd_a2x/sap/purchaseorder/0001
```

**Key design principles:**
- All aggregation (`$apply groupby/aggregate`) runs inside S/4HANA — no full dataset is loaded into CAP
- Server-side pagination (`$top`/`$skip`) for list views — works with 100k+ PO environments
- 5-minute in-memory cache keyed by `{user, filterHash}` to reduce S/4HANA load
- Three auth modes without code changes — configured via the built-in Settings UI

---

## Prerequisites

| Requirement | Version |
|---|---|
| Node.js | ≥ 20 LTS (24.x tested) |
| npm | ≥ 10 |
| @sap/cds-dk | ≥ 9.8 (`npm i -g @sap/cds-dk`) |
| SAP S/4HANA | On-premise 2022+ or S/4HANA Cloud PE 2025.001+ |
| SAP BTP Subaccount | Required for production (Cloud Foundry runtime) |
| SAP BTP Destination Service | Required for production |
| SAP BTP XSUAA | Required for production auth |

---

## S/4HANA Backend Setup

### Step 1 — Activate the ICF Service Node

The OData v4 Purchase Order API must be active in the SAP ICF (Internet Communication Framework).

1. Log on to your S/4HANA system as a Basis administrator.
2. Run transaction **SICF**.
3. Navigate to the service path:
   ```
   /sap/opu/odata4/sap/api_purchaseorder_2/srvd_a2x/sap/purchaseorder/0001
   ```
   Shortcut: In SICF, use **Edit → Find Service** and search for `api_purchaseorder_2`.
4. Right-click the service node → **Activate Service**.
5. Confirm the activation dialog.

> **On-premise only:** If you are on a system without the A2X service variant, check for the SRVD framework activation under `/sap/opu/odata4`. Contact your Basis team if the path does not exist — a support package may be needed.

### Step 2 — Verify the Service is Reachable

Open a browser and navigate to:
```
http://<your-host>:<port>/sap/opu/odata4/sap/api_purchaseorder_2/srvd_a2x/sap/purchaseorder/0001/$metadata
```
You should receive an XML metadata document. If you get a 403, the service is active but your user lacks authorisation (see Step 3).

**Example (local test system):**
```
http://s4hana01.asapio.lokal:50000/sap/opu/odata4/sap/api_purchaseorder_2/srvd_a2x/sap/purchaseorder/0001/$metadata
```

### Step 3 — Assign Authorizations to the Connecting User

The SAP user connecting to the API needs the following authorization objects:

| Object | Field | Value |
|---|---|---|
| `M_BEST_BSA` | BSART | `*` (all PO document types) |
| `M_BEST_EKG` | EKGRP | `*` or specific purchasing groups |
| `M_BEST_EKO` | EKORG | `*` or specific purchasing orgs |
| `M_BEST_WRK` | WERKS | `*` or specific plants |

**Recommended approach:** Assign the role `SAP_MM_PO_DISPLAY` (display-only) to the connecting user. This role grants read access to all purchase order data without write privileges.

For the **service user mode**, create a dedicated RFC/dialog user (e.g., `SRV_SPENDLENS`) with the display role only — never use an admin account.

### Step 4 — (Optional) Configure Cloud Connector

If your S/4HANA system is on-premise and SpendLens runs on SAP BTP Cloud Foundry, you need the **SAP BTP Cloud Connector** to bridge the two networks.

1. Install the Cloud Connector on a machine in the same network as your S/4HANA system.
2. In the Cloud Connector Admin UI (`https://localhost:8443`), log on and connect to your BTP subaccount.
3. Add a **System Mapping**:
   - Internal Host: `s4hana01.asapio.lokal`
   - Internal Port: `50000`
   - Virtual Host: `s4hana01` (used in the BTP destination)
   - Virtual Port: `50000`
   - Protocol: HTTP
4. Add a **Resource** for the path `/sap/opu/odata4/` with **Path and All Sub-paths** access.

---

## BTP Setup (Production)

### Create the Destination `S4D_PP`

In your BTP Cockpit → **Connectivity → Destinations → New Destination**:

**For Basic Authentication:**
```
Name:            S4D_PP
Type:            HTTP
URL:             http://s4hana01:50000
ProxyType:       OnPremise
Authentication:  BasicAuthentication
User:            <SAP_USER>
Password:        <SAP_PASSWORD>
```

**For Principal Propagation:**
```
Name:            S4D_PP
Type:            HTTP
URL:             http://s4hana01:50000
ProxyType:       OnPremise
Authentication:  PrincipalPropagation
```
> Requires Trust Configuration between BTP and the S/4HANA Identity Provider.

**For Service User (technical user):**
```
Name:            S4D_PP
Type:            HTTP
URL:             http://s4hana01:50000
ProxyType:       OnPremise
Authentication:  BasicAuthentication
User:            SRV_SPENDLENS
Password:        <SERVICE_PASSWORD>
```

**Additional Properties (all modes):**

| Property | Value |
|---|---|
| `sap-client` | `100` (your SAP client number) |
| `sap-language` | `EN` |
| `HTML5.DynamicDestination` | `true` |
| `WebIDEEnabled` | `true` |

### Create XSUAA Service Instance

```bash
cf create-service xsuaa application spendlens-xsuaa -c xs-security.json
```

### Create Destination Service Instance

```bash
cf create-service destination lite spendlens-dest
```

---

## Local Development Setup

### 1. Clone and Install

```bash
git clone <repo-url>
cd cap-spend-app
npm install
```

### 2. Configure Local Destination

Edit `default-env.json` (already gitignored via `default-*.json`):

```json
{
  "destinations": [
    {
      "name": "S4D_PP",
      "url": "http://s4hana01.asapio.lokal:50000",
      "username": "YOUR_SAP_USERNAME",
      "password": "YOUR_SAP_PASSWORD",
      "authentication": "BasicAuthentication",
      "proxyType": "OnPremise"
    }
  ],
  "VCAP_SERVICES": {}
}
```

> **Never commit this file.** It is covered by `.gitignore` via `default-*.json`.

### 3. Start the Development Server

```bash
npm run dev
```

The CAP server starts on **http://localhost:4004**.

---

## Authentication Modes

SpendLens supports three authentication modes, configurable at runtime via the **Connection Setup UI** — no code changes or restarts required.

| Mode | How it works | When to use |
|---|---|---|
| **Basic Auth** | Each user enters their own SAP username and password when connecting. Credentials are forwarded to S/4HANA via the destination. Not stored in the app. | Development, small teams with existing SAP accounts |
| **Principal Propagation** | BTP SSO — the user's identity is forwarded to S/4HANA transparently. Requires Trust Configuration between BTP and S/4HANA IDP. | Production with BTP Identity Authentication Service |
| **Service User** | A single technical SAP user connects on behalf of all app users. SpendLens manages its own users, roles, and org-unit scoping. | Shared deployments, customers without direct SAP logins |

### Service User — Built-in Roles

When using Service User mode, SpendLens manages its own user store:

| Role | Permissions |
|---|---|
| `SpendAdmin` | Full access — manage users, roles, alerts, configuration |
| `SpendManager` | Read all spend data — create and manage own alerts — can be scoped to specific CompanyCode / Plant |
| `SpendViewer` | Read-only — view dashboards and alerts — no config access |

Org-unit scoping: A `SpendManager` can be restricted to one or more `CompanyCode`, `Plant`, or `PurchasingOrg` values. Users can never see data outside their assigned scope — the restriction is injected as a mandatory OData `$filter` at the service layer.

---

## Connection Setup UI

After starting the app, open the settings page at:

```
http://localhost:4004/config/webapp/index.html
```

The setup UI has three sections:

1. **System Connection** — destination name, optional direct URL, OData path
2. **Authentication** — select auth mode; enter service user credentials if applicable
3. **Connection Status** — test the live connection, see response time and system info

Click **Test Connection** to verify access before saving. The result (including HTTP response time) is stored in the database and shown in the status card.

Click **Save Configuration** to persist. The spend services pick up the new config within 30 seconds (cache TTL).

---

## Running the App

| URL | Description |
|---|---|
| `http://localhost:4004/config/webapp/index.html` | Connection & Auth Setup |
| `http://localhost:4004/spend-cockpit/webapp/index.html` | Main Dashboard (Phase 2) |
| `http://localhost:4004/spend/` | SpendService OData endpoint |
| `http://localhost:4004/config/` | ConfigService OData endpoint |
| `http://localhost:4004/alerts/` | AlertService OData endpoint |

---

## Project Structure

```
cap-spend-app/
│
├── app/
│   ├── config/webapp/              # Connection & Auth setup UI (SAPUI5 Freestyle)
│   │   ├── index.html
│   │   ├── manifest.json
│   │   ├── Component.js
│   │   ├── css/settings.css
│   │   ├── view/Settings.view.xml
│   │   └── controller/Settings.controller.js
│   │
│   └── spend-cockpit/              # Main dashboard (SAPUI5 Freestyle — Phase 2)
│
├── db/
│   ├── schema.cds                  # AppUser, AppRole, AppUserScope,
│   │                               # SpendAlert, SpendAlertHistory,
│   │                               # AppConfig, AppSession
│   └── undeploy.json
│
├── srv/
│   ├── external/
│   │   └── API_PURCHASEORDER_2.cds # Focused OData v4 entity model (PO header + item)
│   │
│   ├── spend-service.cds           # SpendService: KPI functions + entity projections
│   ├── spend-service.js            # Handler: $apply delegation, cache, scope injection
│   │
│   ├── alert-service.cds           # AlertService: CRUD + EvaluateAlerts action
│   ├── alert-service.js            # Handler: evaluation engine, polling, email stub
│   │
│   ├── config-service.cds          # ConfigService: AppConfig CRUD + TestConnection
│   └── config-service.js           # Handler: HTTP probe, password masking
│
├── .cdsrc.json                     # CDS configuration (SQLite dev, HANA prod)
├── default-env.json                # LOCAL DEV ONLY — gitignored — destination credentials
├── xs-security.json                # XSUAA config (auto-generated by cds init)
├── OP_PURCHASEORDER_0001.json      # Original SAP Purchase Order OpenAPI v4 spec
└── package.json
```

---

## KPI Reference

All KPIs are computed from OData v4 `$apply` aggregation queries — S/4HANA does the math.

| KPI | API Fields Used | Entity |
|---|---|---|
| Total Committed Spend | `NetAmount` (sum) | `PurchaseOrderItem` |
| Open PO Value | `NetAmount` where `IsFinallyInvoiced = false` | `PurchaseOrderItem` |
| Pending Release Value | `NetAmount` where `ReleaseIsNotCompleted = true` | `PurchaseOrder` |
| Outstanding Invoice Exposure | `NetAmount` where `InvoiceIsExpected AND NOT IsFinallyInvoiced` | `PurchaseOrderItem` |
| Cash Discount Opportunity | `NetAmount × CashDiscount1Percent / 100` | `PurchaseOrder` |
| Down Payment Exposure | `DownPaymentAmount` (sum) | `PurchaseOrder` |
| Overdue PO Count/Value | `PurchaseOrderDate + PlannedDeliveryDurationInDays < today AND NOT IsCompletelyDelivered` | `PurchaseOrderItem` |
| Unacknowledged POs | Count where `IsOrderAcknRqd = true` | `PurchaseOrderItem` |
| Spend by Dimension | Grouped `NetAmount` by CompanyCode / Plant / Supplier / MaterialGroup / PurchasingOrg | `PurchaseOrderItem` |
| Monthly Trend | `groupby((year(CreationDate), month(CreationDate)), aggregate(NetAmount))` | `PurchaseOrderItem` |
| Top Suppliers | `groupby((Supplier), aggregate(NetAmount)) orderby NetAmount desc top 20` | `PurchaseOrderItem` |

**Date range defaults:** Last 3 months rolling. Reference date: `CreationDate` (toggle to `LastChangeDateTime`).

**Org filter dimensions:** CompanyCode → PurchasingOrganization → PurchasingGroup → Plant → ProfitCenter

---

## Alert System

Alerts evaluate the same KPI aggregations and fire when a threshold is breached.

### Defining an Alert (via API)

```json
POST /alerts/Alerts
{
  "dimension":      "Plant",
  "dimensionValue": "0603",
  "metric":         "NetAmount",
  "threshold":      1000000,
  "currency":       "EUR",
  "period":         "MTD",
  "dateField":      "CreationDate",
  "label":          "Plant 0603 monthly spend limit",
  "notifyEmail":    "cpo@company.com"
}
```

### Period Codes

| Code | Meaning |
|---|---|
| `MTD` | Month-to-date (1st of current month to today) |
| `QTD` | Quarter-to-date (1st of current quarter to today) |
| `YTD` | Year-to-date (Jan 1 to today) |
| `ROLLING90D` | Rolling last 90 days |

### Evaluation

- Triggered on every dashboard load
- Background polling every 15 minutes (configurable via `SPEND_ALERT_POLL_MS` env var)
- Alert evaluation reuses the 5-minute KPI cache — no extra S/4HANA calls when cache is warm
- Each breach is logged in `SpendAlertHistory`
- Email notifications: configure `notifyEmail` in the alert definition

---

## Deployment (BTP CF)

### Build

```bash
npm run build           # cds build → gen/
mbt build               # requires MTA Build Tool: npm i -g mbt
```

### Deploy

```bash
cf login -a <api-endpoint> -o <org> -s <space>
cf deploy mta_archives/<app>.mtar
```

### Environment Variables

| Variable | Default | Description |
|---|---|---|
| `SPEND_ALERT_POLL_MS` | `900000` | Alert polling interval in ms (min 60000) |
| `NODE_ENV` | `development` | Set to `production` for HANA + XSUAA |

---

## Troubleshooting

### HTTP 403 on $metadata

Your SAP user lacks the `M_BEST_BSA` authorization. Assign role `SAP_MM_PO_DISPLAY` or contact your SAP Basis team.

### HTTP 404 on Service Path

The ICF node is not active. Run SICF → find `api_purchaseorder_2` → activate service.

### "No URL available" in Connection Test

Either the BTP destination `S4D_PP` is not configured, or no **Direct URL** is set. Check `default-env.json` (local dev) or the BTP Cockpit destination configuration (production).

### $apply Returns Empty Results

Not all S/4HANA versions support `$apply` on all entity sets. Minimum required: S/4HANA on-premise 2022 FPS01 or S/4HANA Cloud PE 2025.001. Check the CAP server logs — if the query is rejected by S/4HANA, a fallback to client-side aggregation may be needed.

### Cloud Connector: "Could not reach internal system"

- Verify the Cloud Connector is running and connected to your BTP subaccount
- Confirm the System Mapping includes the correct internal host and port
- Check that the Resource path `/sap/opu/odata4/` is mapped with **Path and All Sub-paths**
- Test from the Cloud Connector host: `curl http://s4hana01.asapio.lokal:50000/sap/opu/odata4/.../$metadata`

### Cache Issues (stale data after config change)

Config cache TTL is 30 seconds. KPI cache TTL is 5 minutes. To force an immediate refresh, include header `x-spend-refresh: true` in your request, or restart the CAP server in dev mode.
