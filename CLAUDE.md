# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Local dev (hot-reload, mocked auth, in-memory SQLite)
cds watch

# Hybrid dev (bindings from ~/.cds-services.json, connects to real S/4HANA via default-env.json)
cds watch --profile hybrid

# Production start
node server.js

# Run all tests
npm test

# Run a single test file
npx jest test/spend-service-filters.test.js

# Run tests matching a name pattern
npx jest --testNamePattern="_buildFilter"
```

## Architecture

**SpendLens** is a CAP Node.js app providing procurement spend intelligence by proxying SAP S/4HANA Purchase Order data (OData v4 `API_PURCHASEORDER_2`). CAP acts purely as a proxy and cache layer — all aggregation happens in-memory in Node.js after fetching raw rows from S/4HANA.

### Backend services (`srv/`)

| Service | Path | Purpose |
|---|---|---|
| `SpendService` | `/spend` | All spend data — KPI functions, charts, PO entity passthrough |
| `ConfigService` | `/config` | Connection settings (destination, auth mode), `TestConnection` action |
| `AlertService` | `/alerts` | Threshold alert CRUD + background evaluation loop (15 min polling) |

**SpendService** is the core service. It exposes OData functions (`KpiSummary`, `SpendByDimension`, `SpendTrend`, `TopSuppliers`, `FilterValues`, `ExportPOItems`) rather than aggregated entities. The handler fetches raw PO header and item pages from S/4HANA via `_fetchAllOdata` (paginated, 1000 rows/page), then aggregates in-memory. Results are cached in `node-cache` for 5 minutes, keyed by `{operation, userId, filterHash}`. Cache is bypassed with the `x-spend-refresh` request header.

**Key function parameter pattern:** OData v4 function calls must pass parameters in the URL path (e.g. `KpiSummary(dateFrom=2025-01-01,...)`), not as query-string params. The `_fnParams()` helper handles both formats for backward compatibility. The frontend `ApiClient.js` uses `_fn()` to build correct path-level parameters.

**Filter routing:** Header-level filters (`CompanyCode`, `PurchasingOrganization`, `PurchasingGroup`, `Supplier`, `PurchaseOrderType`) are pushed to S/4HANA as `$filter`. Item-level filters (`Plant`, `MaterialGroup`) are applied locally in `_applyRowFilters()` after fetching, because S/4HANA's item endpoint doesn't support all filter combinations.

### Database (`db/schema.cds`)

SQLite in dev (in-memory), SAP HANA in production. Only local/config data is stored — spend data is never persisted:
- `AppConfig` — singleton row (`configKey='main'`): destination name, auth mode, service credentials
- `AppUser` / `AppUserRole` / `AppUserScope` — built-in user management (service auth mode only)
- `SpendAlert` / `SpendAlertHistory` — threshold alerts with evaluation history
- `AppSession` — session tokens (service auth mode)

### Auth modes

Configured in `AppConfig.authMode` (DB) or `SPEND_AUTH_MODE` env var (fallback):
- `basic` — user's SAP credentials forwarded via BTP destination
- `principal` — BTP Principal Propagation / SSO
- `service` — fixed technical user; org-unit scoping enforced via `AppUserScope` (injected into every S/4HANA filter in `_buildScopeFilter()`)

### Frontend (`app/spendlens/webapp/`)

SAPUI5 app served statically from `server.js` at `/app/spendlens`. Uses the MVC router with six views: `Dashboard`, `Analytics`, `POMonitor`, `Suppliers`, `Alerts`, `Settings`.

All backend calls go through `lib/ApiClient.js` (a plain AMD module). Controllers communicate filter state via the SAPUI5 event bus (`spendlens/filtersChanged`). Utilities in `lib/`: `Formatters.js`, `DateHelper.js`, `FilterUtils.js`.

### Local dev connectivity

`default-env.json` (gitignored) supplies the S/4HANA destination for hybrid mode. The destination is named `S4D` in that file but referenced as `S4D_PP` in production BTP. `~/.cds-services.json` provides CAP service bindings for hybrid profile.

### Tests (`test/`)

Jest unit tests for pure functions — no CDS runtime needed. Tests mock `@sap/cds` and `node-cache`. All three test files cover `SpendService` internals (`_parseFilters`, `_buildFilter`, `_pickFilters`, `_applyRowFilters`) and frontend utilities (`DateHelper`, `FilterUtils`).
