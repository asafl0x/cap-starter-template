# ASAPIO Spend Lens — Technical Reference

Complete inventory of every source file, configuration, and generated artifact in the project.

---a

## Project Layout

```
cap-spend-app/
├── app/spendlens/webapp/   Frontend SAPUI5 application
├── db/                     CDS entity definitions
├── srv/                    CAP Node.js backend services
├── test/                   Jest unit tests
├── gen/srv/                Build output (CF deployment artefact)
├── server.js               Express bootstrap
├── mta.yaml                MTA build / BTP deployment descriptor
├── xs-security.json        XSUAA role definitions
├── .cdsrc.json             CDS profile configuration
└── package.json            Node.js project manifest
```

---

## Backend — `srv/`

### Services

| File | Purpose |
|---|---|
| `spend-service.cds` | CDS interface: declares all SpendService OData functions, PO entity projections, and role requirement |
| `spend-service.js` | Core aggregation engine. Fetches raw PO header and item pages from S/4HANA via `_fetchAllOdata` (paginated 1000 rows/page), aggregates in-memory, and writes to `kpiCache` (5 min) and `rawDataCache` (24 h). Exposes `KpiSummary`, `SpendByDimension`, `SpendTrend`, `TopSuppliers`, `FilterValues`, `ExportPOItems`, `POMonitorRows`, `AlertCount`, `SystemInfo` |
| `config-service.cds` | CDS interface: `Config` entity (singleton), `TestConnection`, `TestBtpAvailability`, `ListDestinations`, `ReadLocalDestinations`, `WriteLocalDestinations` |
| `config-service.js` | Connection settings manager. Creates the default AppConfig row on first start (`_ensureDefaultConfig`), handles the full settings lifecycle, and writes every write/test event to AuditLog |
| `alert-service.cds` | CDS interface: `SpendAlert` and `SpendAlertHistory` entities, `EvaluateAlerts` and `DismissAlert` actions |
| `alert-service.js` | Spend limit CRUD, background polling loop (`_startPolling`, 15-min default), threshold evaluation against live KPI data, breach history recording, and AuditLog writes for all CRUD operations |
| `audit-service.cds` | Read-only projection on `AuditLog` — exposes the `Log` entity |
| `audit-service.js` | Passes all reads through to the database; no write operations |
| `destination-service.cds` | CDS interface: `AvailableDestinations` entity read + `getAvailableDestinations` function |
| `destination-service.js` | Delegates to `destinations-resolver.js`; populates `destinations-cache.js` on each call |

### Utilities

| File | Purpose |
|---|---|
| `audit.js` | `log(entry)` — writes a single AuditLog row; swallows errors so audit failures never block business operations. `diff(before, after, sensitive)` — returns only changed scalar fields, omitting sensitive ones |
| `destinations-resolver.js` | Resolves available destinations based on mode: `local` reads `default-env.json` via `readDefaultEnv()`, `btp` queries BTP Destination Service, `auto` uses BTP when VCAP_SERVICES has bindings, otherwise local |
| `destinations-cache.js` | Simple in-process Map keyed by destination name. Populated by `destination-service.js` so `proxy-handler.js` can resolve aliases without a round-trip |
| `proxy-handler.js` | Registers `GET/POST /backend-proxy/:alias/*`. In local mode, forwards the request directly to the URL from `destinations-cache`; in BTP mode, routes through SAP Cloud SDK + BTP Connectivity service |

### External Service Definitions — `srv/external/`

| File | Purpose |
|---|---|
| `API_PURCHASEORDER_2.cds` | CDS external service definition for `API_PURCHASEORDER_2` (OData v4). Declares the entity types and associations used by SpendLens: `PurchaseOrder`, `PurchaseOrderItem`, `PurchaseOrderAccountAssignment`, `_SupplierAddress` |
| `OP_PURCHASEORDER_0001.cds` | Supplemental OData v4 definitions (OP schema — used for type references in `API_PURCHASEORDER_2.cds`) |
| `OP_PURCHASEORDER_0001.json` | Companion metadata JSON for the OP schema |

---

## Database — `db/`

| File | Purpose |
|---|---|
| `schema.cds` | All persisted entities: `AppConfig` (connection settings singleton), `SpendAlert` (limit definitions), `SpendAlertHistory` (breach log), `AuditLog` (immutable change history). No spend data is ever stored here |
| `undeploy.json` | Lists entities to undeploy on `cds undeploy` — used during BTP HANA migrations |

---

## Frontend — `app/spendlens/webapp/`

### Entry Points

| File | Purpose |
|---|---|
| `Component.js` | SAPUI5 Component bootstrap. Initialises the global JSONModel (filter state, date preset, loading flags), loads AppConfig from the backend, sets `ROLLING90D` as the default date range |
| `manifest.json` | SAPUI5 app descriptor — routing table (9 routes), component metadata, i18n reference |
| `index.html` | Standalone HTML entry point for local `http://localhost:4004/app/spendlens` |

### Controllers — `controller/`

| File | Purpose |
|---|---|
| `App.controller.js` | Shell controller. Owns the filter bar, date preset selector, filter chip rendering, named preset save/load, `onApplyFilters` / `onClearFilters`, and event bus publish (`spendlens/filtersChanged`) |
| `Dashboard.controller.js` | KPI tile grid, alert strip, spend trend chart (Chart.js), top-suppliers table, spend rankings chart. Tile 🔔 buttons open the alert dialog. Generates 15+ tiles with primary/secondary sizing, delta badges, and threshold bars |
| `Analytics.controller.js` | Spend-by-dimension chart and detail table. Dimension selector, prior-period compare toggle, drill navigation to PO Monitor or Suppliers |
| `POMonitor.controller.js` | Full PO list with five tabs, sortable columns, pagination, CSV export, and the PO detail slide-in panel (line items + account assignments) |
| `Suppliers.controller.js` | Supplier list panel + detail infoboard. Supplier spend KPIs, trend chart, top POs table, and 🔔 limit button |
| `Alerts.controller.js` | Spend limits CRUD table and alert history log. Create / edit / delete dialogs, manual evaluate button, dismiss action |
| `Settings.controller.js` | Two-tab settings page. Connection tab: destination selector, Basic Auth credential editor, local destinations JSON editor, connection test. User tab: deep-link config, CapEx/OpEx category codes, org-unit display labels |
| `Admin.controller.js` | Role hierarchy reference page. Documents the single `SpendLens User` role and BTP assignment instructions |
| `Audit.controller.js` | Read-only audit log viewer with field-level change diffs |
| `Help.controller.js` | Markdown renderer with TOC, scroll spy, full-text search, and code/table/blockquote support. Loads `readme.md` (User Guide) and `techdoc.md` (Technical Reference) from the backend |

### Views — `view/`

Each XML view is a thin SAPUI5 shell that provides the `sap.tnt.ToolPage` page skeleton and a `core:HTML` element (id `sl-*`) that the matching controller fills with rendered HTML. No binding logic lives in views.

| File | Notes |
|---|---|
| `App.view.xml` | ToolPage with SideNavigation, global filter panel (always visible), filter chips row |
| `Dashboard.view.xml` | Single `core:HTML id="sl-dashboard"` |
| `Analytics.view.xml` | Single `core:HTML id="sl-analytics"` |
| `POMonitor.view.xml` | Single `core:HTML id="sl-pomonitor"` |
| `Suppliers.view.xml` | Single `core:HTML id="sl-suppliers"` |
| `Alerts.view.xml` | Single `core:HTML id="sl-alerts"` |
| `Settings.view.xml` | `core:HTML id="sl-card-grid"` + SAPUI5 `MessageStrip` and save/test buttons |
| `Admin.view.xml` | Single `core:HTML id="sl-admin"` |
| `Audit.view.xml` | Single `core:HTML id="sl-audit-view"` |
| `Help.view.xml` | Single `core:HTML id="sl-help"` |

### Lib — `lib/`

| File | Purpose |
|---|---|
| `ApiClient.js` | Central HTTP client (AMD module, no ES modules). All backend calls. Handles CSRF tokens for write operations, Basic Auth header, and the `x-spend-refresh` cache-bypass header. Exposes: `getKpiSummary`, `getSpendByDimension`, `getSpendTrend`, `getTopSuppliers`, `getFilterValues`, `getPOMonitorRows`, `getConfig`, `saveConfig`, `testConnection`, `getAlerts`, `saveAlert`, `deleteAlert`, `evaluateAlerts`, `dismissAlert`, `getAuditLog` |
| `Formatters.js` | `compact(value, currency)` — abbreviated currency amounts (K/M/B). `number(v)` — locale integer. `deltaBadge(cur, prior, invert, mode)` — ▲/▼ delta HTML with colour. `percent(v)`. `date(iso)`. `poStatus(flags)` |
| `DateHelper.js` | `resolve(preset)` → `{ dateFrom, dateTo }`. Handles all presets: `TODAY`, `ROLLING7D`, `ROLLING30D`, `ROLLING90D`, `ROLLING180D`, `YTD`, `LAST_YEAR`, `ALL`. Also `priorRange(dateFrom, dateTo)` for prior-period deltas |
| `FilterUtils.js` | Encodes/decodes the `filters` OData function parameter string. Builds the filter summary chip labels. `buildFilterParam(state)` → URI string |
| `Labels.js` | Resolves org-unit codes to display names from the `orgUnitLabels` AppConfig JSON blob. `label(type, id)` → display name or raw ID |
| `DeepLinks.js` | Constructs deep-link URLs for PO documents. Supports WebGUI (`/sap/bc/gui/sap/its/webgui`) and Fiori Launchpad patterns. `poUrl(po, config)` → URL string or `null` |
| `ExportUtils.js` | `exportPOItemsCSV(filters, params)` — fetches `ExportPOItems` from the backend and triggers a browser file download. `exportDashboardPPTX(data)` — generates a PptxGenJS slide deck with KPI tiles, charts (canvas `toDataURL`), and tables |
| `POMonitorUtils.js` | Row rendering and sorting helpers shared between `POMonitor.controller.js` and `Suppliers.controller.js`. Tab filter predicates, status flag HTML, account assignment chip HTML |
| `SupplierUtils.js` | Supplier name deduplication (strips legal suffixes), avatar initials, share-bar HTML, concentration metric |
| `DataLineage.js` | Renders the ⓘ data lineage popover. `infoBtn(metric)` → HTML button. `show(metric, anchor)` — positions and displays the popover with source entity, formula, and caveats for the given metric |

### Styles

| File | Purpose |
|---|---|
| `css/spendlens.css` | Full design system: OKLCH token definitions, global layout, KPI tile grid (12-column), chart cards, tables, filter chips, dimension buttons, alert cards, PO detail slide-in, settings form, modal dialogs, sidebar overrides, toolbar overrides, responsive breakpoints, print styles |
| `css/2025.1.ASAPIO_Box_150x150.png` | ASAPIO brand logo displayed in the shell header |

### i18n

| File | Purpose |
|---|---|
| `i18n/i18n.properties` | UI5 i18n resource bundle. Used only for SAPUI5 control labels declared in XML views; all dynamically rendered content uses inline strings |

---

## Configuration Files

| File | Purpose |
|---|---|
| `server.js` | Express bootstrap. Registers `/backend-proxy` (via `proxy-handler`), serves the SAPUI5 app at `/app/spendlens`, vendor JS at `/app/lib/vendor`, `readme.md` at `/app/help-content`, and `techdoc.md` at `/app/techdoc`. Sets SAP Cloud SDK log level to `warn` |
| `.cdsrc.json` | CDS profile configuration. Base: SQLite `spendlens-dev.sqlite`, mocked auth with `FFA` and wildcard user. `[hybrid]`: same auth + `API_PURCHASEORDER_2` credentials (suppresses CDS auto-mock). `[production]`: HANA db, XSUAA auth, CSRF enabled |
| `mta.yaml` | MTA build descriptor for BTP Cloud Foundry deployment. Defines the `srv` module (CAP Node.js), `db` module (HANA HDI deployer), and three managed service resources: XSUAA (`cap-spend-app-auth`), HANA HDI (`cap-spend-app-db`), Destination Service (`cap-spend-app-destination`) |
| `xs-security.json` | XSUAA security descriptor. Defines the single scope `asapio.spendlens.user`, role template `SpendLens User`, and role collection `SpendLens User` |
| `package.json` | Node.js dependencies and scripts: `start` (`node server.js`), `test` (`jest`). Key deps: `@sap/cds`, `@sap-cloud-sdk/http-client`, `@sap-cloud-sdk/connectivity`, `node-cache`, `better-sqlite3`, `pptxgenjs` |
| `skills-lock.json` | Claude Code impeccable skill version lock — not deployed, dev tooling only |

---

## Tests — `test/`

Unit tests (Jest). No CDS runtime, no database, no network required. All external dependencies are mocked.

| File | Covers |
|---|---|
| `spend-service-filters.test.js` | `_applyRowFilters`, `_fetchAllOdata` pagination, filter hash keying |
| `formatters.test.js` | `compact`, `number`, `deltaBadge`, `percent`, `date` |
| `date-helper.test.js` | All date preset resolutions and `priorRange` |
| `filter-utils.test.js` | `buildFilterParam`, filter encode/decode, chip label generation |
| `labels.test.js` | `Labels.label()` resolution and fallback |
| `data-lineage.test.js` | `infoBtn` HTML output, metric registry completeness |
| `po-monitor-utils.test.js` | Tab filter predicates, status flag logic |
| `supplier-utils.test.js` | Name deduplication, avatar initials, share computation |
| `capex-opex.test.js` | CapEx/OpEx classification from `AccountAssignmentCategory` |
| `config-service.test.js` | `_ensureDefaultConfig`, TestConnection response mapping |
| `alert-polling.test.js` | Polling loop, evaluation logic, threshold breach detection |
| `po-detail.test.js` | PO detail panel HTML rendering and account assignment chips |

---

## Generated Files — `gen/srv/`

Produced by `mbt build`. Not edited directly — all changes go in the source files above.

| Path | Contents |
|---|---|
| `gen/srv/srv/csn.json` | Compiled CDS model (all services + entities in CSN format) |
| `gen/srv/srv/odata/v4/*.xml` | OData EDMX metadata documents for each service |
| `gen/srv/srv/_i18n/` | Localised message bundles (39 languages) |
| `gen/srv/srv/*.js` | Copies of all `srv/*.js` source files |
| `gen/srv/server.js` | Copy of root `server.js` |
| `gen/srv/.cdsrc.json` | Copy of root `.cdsrc.json` — must be kept in sync |
| `gen/srv/package.json` | Deployment-scoped package manifest |

---

## Key Data Flows

### Dashboard load

```
App.controller.js  onApplyFilters()
  → ApiClient.getKpiSummary(params)
      → GET /spend/KpiSummary(dateFrom=...,dateTo=...,...)
          → spend-service.js _fetchAllOdata()   [cache miss only]
              → executeHttpRequest(dest, S/4 PO headers + items)
          → aggregate in-memory
          → write kpiCache
  → Dashboard.controller.js _render(kpi, prior, alerts)
      → inject tile HTML into sl-dashboard
```

### Config save

```
Settings.controller.js  onSave()
  → ApiClient.saveConfig(body)
      → PATCH /config/Config('main')
          → config-service.js  after UPDATE
              → audit.diff(before, body)
              → audit.log(changes)
```

### Destination resolution

```
spend-service.js  executeHttpRequest(destName, path)
  → destinations-resolver.js  resolveDestination(name, jwt, mode)
      mode=local  → readDefaultEnv() → default-env.json
      mode=btp    → BTP Destination Service API
      mode=auto   → VCAP_SERVICES present? btp : local
```
