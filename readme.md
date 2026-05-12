# ASAPIO Spend Lens

**Procurement spend intelligence for SAP S/4HANA.**

Spend Lens connects to your S/4HANA system and turns raw Purchase Order data into a live analytics application — with no data replication, no ETL pipeline, and no additional SAP licence required.

---

## What it does

| Capability | Description |
|---|---|
| **KPI Dashboard** | 15+ procurement KPIs in real time: total spend, open PO value, CapEx vs. OpEx, pending release, overdue items, supplier count, and more. Each KPI shows the delta against the prior period. |
| **Spend Analytics** | Break down spend by any dimension — Supplier, Company Code, Plant, Purchasing Organisation, Purchasing Group, Material Group, Cost Centre, WBS Element, Profit Centre, or CapEx/OpEx. Compare against a prior period. Drill into any dimension to see matching purchase orders. |
| **PO Monitor** | Full purchase order list with five pre-built tabs: All, Overdue, Pending Release, Unacknowledged, Blocked, and Not Invoiced. Sort and filter by any column. Click any PO to see line items and account assignments in a slide-in panel. CSV export of any filtered view. |
| **Supplier Profiles** | Ranked supplier list with detail infoboards showing spend trend, KPI summary, and recent purchase orders for each supplier. |
| **Spend Limits** | Set upper and lower thresholds on any KPI (e.g. "alert me when total spend exceeds 5M" or "alert me when open PO value drops below 500K"). Breaches are highlighted in the dashboard and logged to a breach history. |
| **PPTX Export** | Generate a ready-to-present PowerPoint slide deck from the Dashboard, Analytics, or any Supplier profile — KPI tiles, charts, and data tables included. |
| **Audit Log** | Immutable record of every configuration change and connection test, with field-level diffs. |

---

## What it does NOT do

- Does not write any data to S/4HANA — read-only.
- Does not replicate or store spend data — all analytics run in memory from live S/4HANA API calls.
- Does not require an SAP licence extension, additional BTP entitlement beyond the three standard services listed below, or an S/4HANA add-on.
- Does not access FI/CO, HR, material master, contracts, scheduling agreements, or any module outside MM/Purchasing.

---

## Filters and date ranges

A filter bar is visible on every analytics view. Filters apply globally across Dashboard, Analytics, PO Monitor, and Suppliers — no need to re-apply when switching views.

**Date presets:** Today, Rolling 7 / 30 / 90 / 180 days, Year to Date, Last Year, All.

**Dimension filters:** Company Code, Plant, Purchasing Organisation, Purchasing Group, Material Group, PO Type, Supplier (by name or ID), Requestor.

**Date field:** Filter by Creation Date or PO Date.

Active filters are shown as removable chips. Frequently used combinations can be saved as named presets.

---

## CapEx / OpEx classification

Spend Lens classifies each purchase order item as Capital Expenditure or Operating Expenditure based on the SAP `AccountAssignmentCategory` field. The default classification treats account assignment categories `A` (asset) and `P` (project) as CapEx; everything else as OpEx.

You can customise the CapEx category codes in **Settings → User → CapEx/OpEx Classification**.

---

## Org-unit labels

By default, Spend Lens shows raw SAP codes for Company Codes, Plants, and Purchasing Organisations. You can provide human-readable display labels in **Settings → User → Org-Unit Labels**. Labels are stored as a JSON map of code to display name:

```json
{
  "companyCode": { "1000": "Germany GmbH", "2000": "UK Ltd" },
  "plant":       { "1001": "Berlin Plant", "2001": "Manchester Plant" }
}
```

---

## Deep links to S/4HANA

PO numbers in PO Monitor and Supplier profiles can link directly to the matching document in your S/4HANA system. Two link modes are supported:

- **WebGUI** — standard SAP Web GUI URL (`/sap/bc/gui/sap/its/webgui`)
- **Fiori Launchpad** — semantic object navigation (`PurchaseOrder-displayFactSheet`)

Configure the base URL and link type in **Settings → User → Deep Links**.

---

## System connection

Spend Lens connects to S/4HANA via a named **BTP Destination**. The destination holds the S/4HANA URL and credentials — Spend Lens never stores SAP passwords.

### Supported authentication types

| Type | Description |
|---|---|
| **Basic Authentication** | A fixed SAP technical user. All Spend Lens users share the same SAP identity. Simplest to set up. |
| **Principal Propagation** | The logged-in BTP user's identity is forwarded to S/4HANA. Requires Cloud Connector and trust configuration. Recommended for production. |

### Configuring the connection

1. Open **Settings → Connection**.
2. Select or type the BTP destination name.
3. Click **Test Connection** — Spend Lens calls the S/4HANA OData metadata endpoint and reports the response time and API version.
4. Click **Save**.

### Required S/4HANA authorizations

The SAP user configured in the BTP destination needs read access to the standard Purchase Order OData API (`API_PURCHASEORDER_2`):

| Authorization Object | Required for |
|---|---|
| `M_BEST_BSA` (document type) | Reading PO headers |
| `M_BEST_EKG` (purchasing group) | Reading PO headers |
| `M_BEST_EKO` (purchasing org) | Reading PO headers |
| `M_BEST_WRK` (plant) | Reading PO items |
| `S_SERVICE` with `SRV_NAME = API_PURCHASEORDER_2_0001` | OData API access |

You can restrict field values (e.g. limit `EKORG` to specific purchasing organisations) to scope what data the user can read from the API layer.

---

## User management

Spend Lens uses **SAP BTP XSUAA** for authentication. There are no local user accounts.

A single role collection controls all access:

| Role Collection | Access |
|---|---|
| **SpendLens User** | Full access to all views, including Settings and Audit Log |

To grant access to a user:

1. Open **BTP Cockpit → Subaccount → Security → Role Collections**.
2. Open **SpendLens User**.
3. Click **Edit → Users → Add User**.
4. Enter the user's email and identity provider.
5. Save. The user's next login picks up the role automatically.

---

## Caching and data freshness

Spend Lens caches S/4HANA data in memory to avoid repeated API calls on every page interaction:

| Data | Cache lifetime |
|---|---|
| Raw PO headers | 24 hours |
| Raw PO items | 24 hours |
| Aggregated KPIs and analytics | 5 minutes |

To force a fresh fetch from S/4HANA at any time, click the **Refresh** button in the application header. This bypasses all caches for the current request only.

Caches are held in process memory and are cleared automatically on application restart or redeployment.

---

## Deployment

Spend Lens runs on **SAP BTP Cloud Foundry**. It requires these managed BTP services:

| Service | Plan | Purpose |
|---|---|---|
| XSUAA (`cap-spend-app-auth`) | `application` | Authentication and role management |
| SAP HANA Cloud (`cap-spend-app-db`) | `hdi-shared` | Stores settings, alerts, and audit log |
| Destination Service (`cap-spend-app-destination`) | `lite` | S/4HANA connectivity |
| Connectivity Service (`cap-spend-app-connectivity`) | `lite` | On-premise tunnel via Cloud Connector |

### Build and deploy

```bash
# One-time: install the MTA build tool
npm install -g mbt

# Build the deployment archive
mbt build

# Deploy to Cloud Foundry
cf deploy mta_archives/cap-spend-app_5.2.0.mtar
```

After deployment, the app URL appears in BTP Cockpit under your Cloud Foundry space, in the application list for `cap-spend-app-srv`.

### First-run checklist

- [ ] Configure the S/4HANA destination in BTP Cockpit → Connectivity → Destinations
- [ ] Assign the **SpendLens User** role collection to at least one user in BTP Cockpit → Security → Role Collections
- [ ] Log in and open **Settings → Connection** — select the destination and click Test Connection
- [ ] In **Settings → User**, configure CapEx/OpEx category codes and org-unit labels
- [ ] Open the Dashboard and choose your default date range

---

## Minimum requirements

| Component | Version |
|---|---|
| SAP S/4HANA On-Premise | 1909 or later |
| SAP S/4HANA Cloud | 2011 or later |
| SAP BTP | Cloud Foundry environment |
| Node.js (local development only) | 18 or later |

---

## For developers

The in-app **Help → Technical Reference** tab (or [`techdoc.md`](techdoc.md)) documents every source file, service, utility, and data flow. The in-app **Help → User Guide** tab documents the end-user workflows in more detail.

For local development setup, see [`readme.md`](readme.md).

---

*ASAPIO Spend Lens is developed and maintained by [ASAPIO GmbH](https://www.asapio.com).*
*© 2026 ASAPIO GmbH. All rights reserved.*
