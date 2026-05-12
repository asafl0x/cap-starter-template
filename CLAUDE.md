# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Local dev (hot-reload, mocked auth, persistent SQLite: spendlens-dev.sqlite)
# After schema changes: restart cds watch — it auto-migrates the SQLite file on startup
cds watch

# Hybrid dev (connects to real S/4HANA via default-env.json)
cds watch --profile hybrid

# Production start
node server.js

# Run all tests
npm test

# Run a single test file
npx jest test/spend-service-filters.test.js
```

## Architecture

**SpendLens** is a CAP Node.js app providing procurement spend intelligence by proxying SAP S/4HANA Purchase Order data (OData v4 `API_PURCHASEORDER_2`). CAP acts as a proxy and cache layer — all aggregation happens in-memory in Node.js after fetching raw rows from S/4HANA.

### Backend services (`srv/`)

| Service | Path | Purpose |
|---|---|---|
| `SpendService` | `/spend` | All spend data — KPI functions, charts, PO entity passthrough |
| `ConfigService` | `/config` | Connection settings, destination picker, `TestConnection` action |
| `AlertService` | `/alerts` | Threshold alert CRUD + background evaluation loop |
| `DestinationBrowserService` | `/destination-browser` | Lists available destinations from `default-env.json` or BTP |
| `AuditService` | `/audit` | Read-only audit log |

All services require the single role `asapio.spendlens.user`. In local dev (`cds watch`), mocked auth grants this role to all users via `.cdsrc.json`. In production, XSUAA enforces it via the `SpendLens User` role collection.

**SpendService** is the core service. It exposes OData functions (`KpiSummary`, `SpendByDimension`, `SpendTrend`, `TopSuppliers`, `FilterValues`, `ExportPOItems`) rather than aggregated entities. The handler fetches raw PO header and item pages from S/4HANA via `_fetchAllOdata` (paginated, 1000 rows/page), then aggregates in-memory. Results are cached in `node-cache` for 5 minutes, keyed by `{operation, userId, filterHash}`. Cache is bypassed with the `x-spend-refresh` request header.

**Key function parameter pattern:** OData v4 function calls must pass parameters in the URL path (e.g. `KpiSummary(dateFrom=2025-01-01,...)`), not as query-string params. The frontend `ApiClient.js` uses `_fn()` to build correct path-level parameters.

**Filter routing:** Header-level filters (`CompanyCode`, `PurchasingOrganization`, `PurchasingGroup`, `Supplier`, `PurchaseOrderType`) are pushed to S/4HANA as `$filter`. Item-level filters (`Plant`, `MaterialGroup`) are applied locally in `_applyRowFilters()` after fetching.

**Destination resolution** (`srv/destinations-resolver.js`):
- `local` mode → reads `default-env.json` (project root) via `readDefaultEnv()`
- `btp` mode → queries BTP Destination Service via `getAllDestinationsFromDestinationService()`
- `auto` mode → uses BTP when `VCAP_SERVICES` has bindings, otherwise local

### Database (`db/schema.cds`)

SQLite in dev (in-memory), SAP HANA in production. Only local/config data is stored:
- `AppConfig` — singleton row (`configKey='main'`): destination name, destination mode, OData path, deep-link settings, CapEx categories, org-unit labels
- `SpendAlert` / `SpendAlertHistory` — threshold alerts with evaluation history
- `AuditLog` — immutable record of config changes and connection tests

### Auth

Single role `asapio.spendlens.user` — defined in `xs-security.json` as role collection `SpendLens User`.

Local dev: `.cdsrc.json` configures mocked auth; wildcard user `*` gets the role automatically.
Production: XSUAA via BTP; assign the `SpendLens User` role collection in BTP Cockpit.

### Frontend (`app/spendlens/webapp/`)

SAPUI5 app served statically from `server.js` at `/app/spendlens`. Uses the MVC router with nine routes: `Dashboard`, `Analytics`, `POMonitor`, `Suppliers`, `Alerts`, `Settings`, `Admin` (roles), `Help`, `Audit`.

All backend calls go through `lib/ApiClient.js` (a plain AMD module). Controllers communicate filter state via the SAPUI5 event bus (`spendlens/filtersChanged`). Utilities in `lib/`: `Formatters.js`, `DateHelper.js`, `FilterUtils.js`, `Labels.js`, `POMonitorUtils.js`, `ExportUtils.js`, `DeepLinks.js`, `SupplierUtils.js`, `DataLineage.js`.

### Local dev connectivity

`default-env.json` (gitignored, never commit) is the single source of truth for local destinations. It holds destination metadata (name, url, Authentication, ProxyType) and credentials (username, password). The SAP Cloud SDK reads this file automatically when no BTP bindings are present.

Edit destination credentials in **Settings → System Connection** (inline credentials block). The full `default-env.json` destinations array can also be edited directly; restart `cds watch` after changes.

### Tests (`test/`)

Jest unit tests for pure functions — no CDS runtime needed. Tests mock `@sap/cds` and `node-cache`. Test files cover `SpendService` internals and frontend utilities.
