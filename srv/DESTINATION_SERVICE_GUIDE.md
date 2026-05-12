# Backend Connectivity Guide — SpendLens

This document explains how SpendLens connects to SAP S/4HANA and other backend systems.
Use it as a blueprint when adding new API integrations (OData V4, OData V2, REST) to this
app or any derivative CAP project.

---

## 1. Architecture Overview

```
┌──────────────────────────────────────────────────────────────────────┐
│  Browser / SAPUI5 app                                                │
│    GET /spend/KpiSummary(...)   ──►  CAP function handler            │
│    GET /backend-proxy/<alias>/... ──►  alias-based HTTP proxy        │
└──────────────────────────────────────────────────────────────────────┘
                │                              │
                ▼                              ▼
┌──────────────────────────┐    ┌─────────────────────────────────────┐
│  SpendService / handlers │    │  proxy-handler.js                   │
│  executeHttpRequest()    │    │  executeHttpRequest() or direct TCP │
└──────────────────────────┘    └─────────────────────────────────────┘
                │                              │
                ▼                              ▼
     BTP Destination Service  ───────────────────────────────────────►
     + Connectivity Service (Cloud Connector for OnPremise)
                │
                ▼
        SAP S/4HANA (or any backend)
```

Two connectivity paths exist:

| Path | Used by | When |
|------|---------|------|
| `executeHttpRequest({ destinationName })` | `spend-service.js`, `config-service.js` | Server-side data fetching (KPIs, PO Monitor, etc.) |
| `/backend-proxy/:alias/*` | Frontend (future live-data panels) | Client-initiated pass-through to any destination |

Both paths resolve destinations via the **BTP Destination Service** in production, and via
`srv/local-destinations.json` in local development. No hardcoded hostnames in code.

---

## 2. Destination Resolution

### 2.1 BTP mode (production / hybrid)

`executeHttpRequest({ destinationName: 'S4D_PP' })` resolves the destination via
`@sap-cloud-sdk/connectivity`:

1. Reads `VCAP_SERVICES.destination` for service credentials.
2. Calls the Destination Service REST API to fetch the named destination.
3. For `OnPremise` destinations: routes through the Connectivity service and Cloud Connector.
4. Handles authentication automatically (BasicAuthentication, PrincipalPropagation, OAuth2, etc.).

Only destinations tagged with the custom property **`spendLensDest=true`** appear in the
Settings destination picker and in `GET /destination-browser/getAvailableDestinations()`.
Add the property in **BTP Cockpit → Connectivity → Destinations → Edit destination**.

### 2.2 Local mode (no VCAP_SERVICES)

The SAP Cloud SDK reads destinations from `default-env.json` at the project root (gitignored).
Add a top-level `destinations` array (separate from the `VCAP_SERVICES` block):

```json
{
  "destinations": [
    {
      "name": "S4D_PP",
      "url": "https://s4hana01.example.local:44300",
      "authentication": "BasicAuthentication",
      "username": "MY_USER",
      "password": "MY_PASS"
    }
  ]
}
```

`executeHttpRequest({ destinationName: 'S4D_PP' })` will find this entry and call the URL
directly (with `rejectUnauthorized: false` for self-signed certificates if you set
`NODE_TLS_REJECT_UNAUTHORIZED=0` in your shell).

`srv/local-destinations.json` holds display metadata for the Settings picker and alias
mapping for the `/backend-proxy` route. It does **not** contain credentials.

### 2.3 Hybrid mode (local runtime, BTP services)

Bind BTP services locally:

```bash
cds bind --to cap-spend-app-destination
cds bind --to cap-spend-app-connectivity
cds watch --profile hybrid
```

For OnPremise systems via Cloud Connector, open an SSH tunnel to the CF connectivity proxy:

```bash
cf ssh cap-spend-app-srv -L 20003:<connectivity-proxy-host>:<proxy-port>
```

Then set:

```bash
ONPREMISE_PROXY_HOST=localhost
ONPREMISE_PROXY_PORT=20003
```

---

## 3. Destination Browser Service

`GET /destination-browser/getAvailableDestinations()`

Returns the list of available destinations to the UI. Implemented in
`srv/destination-service.js` + `srv/destination-service.cds`.

- **Local mode**: reads `srv/local-destinations.json`.
- **BTP mode**: calls `getAllDestinationsFromDestinationService({ jwt })`, filters by
  `spendLensDest=true`, and populates `destinations-cache.js` for proxy use.

The Settings page calls `POST /config/ListDestinations` (same logic, keeps the proxy cache
in sync). Both endpoints share `destinations-cache.js` for alias resolution.

---

## 4. Adding New API Integrations

### 4.1 OData V4 (current pattern — API_PURCHASEORDER_2)

`spend-service.js` uses `_odata4Get(entitySet, params)` for all paginated S/4HANA reads.
The destination name and OData base path come from `AppConfig` (user-configurable).

```js
const response = await executeHttpRequest(
  { destinationName: 'S4D_PP' },
  {
    method:  'GET',
    url:     '/sap/opu/odata4/sap/api_purchaseorder_2/.../PurchaseOrder?$top=10',
    headers: { Accept: 'application/json' },
  },
  { fetchCsrfToken: false },
);
const rows = response.data?.value ?? [];
```

For **write operations** (POST/PATCH/DELETE) on OData V4, omit `fetchCsrfToken: false`
(the default is `true`) so the SDK automatically fetches and attaches the CSRF token.

### 4.2 OData V2

OData V2 uses the same `executeHttpRequest` call — only the path prefix and response
shape differ (`d.results` instead of `value`):

```js
const response = await executeHttpRequest(
  { destinationName: 'S4D_PP' },
  {
    method:  'GET',
    url:     '/sap/opu/odata/sap/API_SUPPLIER_SRV/A_Supplier?$top=10&$format=json',
    headers: { Accept: 'application/json' },
  },
  { fetchCsrfToken: false },
);
// OData V2 wraps results in { d: { results: [...] } }
const rows = response.data?.d?.results ?? response.data?.value ?? [];
```

For **write operations** on OData V2, the SDK fetches the CSRF token automatically (do
not pass `fetchCsrfToken: false`).

### 4.3 Generic REST

Same pattern, no OData-specific headers needed:

```js
const response = await executeHttpRequest(
  { destinationName: 'MY_REST_API' },
  {
    method:  'GET',
    url:     '/api/v1/resource',
    headers: { Accept: 'application/json' },
  },
);
const data = response.data;
```

For POST with a JSON body:

```js
const response = await executeHttpRequest(
  { destinationName: 'MY_REST_API' },
  {
    method:  'POST',
    url:     '/api/v1/resource',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    data:    Buffer.from(JSON.stringify({ key: 'value' })),
  },
);
```

### 4.4 Reusing multiple destinations in one service

If your service needs to call more than one backend system, read the destination name
from `AppConfig` (or a separate config field) and pass it at call time:

```js
const cfg   = await getConfig();
const dest1 = cfg.destinationName   || 'S4D_PP';    // primary S/4HANA
const dest2 = cfg.destinationName2  || 'MY_OTHER';  // second system

const [r1, r2] = await Promise.all([
  executeHttpRequest({ destinationName: dest1 }, { method: 'GET', url: '...' }),
  executeHttpRequest({ destinationName: dest2 }, { method: 'GET', url: '...' }),
]);
```

---

## 5. Backend Proxy (Phase 4 — Frontend-initiated calls)

`/backend-proxy/:alias/*subpath` is an Express route registered by `srv/proxy-handler.js`
and wired into `server.js`.

The UI can call any backend path by alias without knowing the hostname:

```js
// e.g. fetch live PO detail data bypassing the aggregation cache
const res = await fetch(`/backend-proxy/s4d/sap/opu/odata4/.../PurchaseOrder('4500001234')`);
```

**Local mode**: `proxy-handler.js` forwards to `dest.url + subpath` via direct TCP
(`rejectUnauthorized: false` for self-signed certs).

**BTP mode**: routes through `executeHttpRequest({ destinationName: dest.name })` which
uses the Connectivity service for OnPremise destinations.

The alias-to-destination mapping is kept in `destinations-cache.js` and populated by:
- `destinationsCache.loadFromLocal()` at bootstrap (local mode)
- `destinationsCache.populate(filtered)` after every `ListDestinations` / `getAvailableDestinations()` call (BTP mode)

---

## 6. BTP Deployment Requirements

`mta.yaml` must bind both:

| Service | Plan | Purpose |
|---------|------|---------|
| `destination` | `lite` | Resolves named destinations and their auth config |
| `connectivity` | `lite` | Tunnels OnPremise traffic through Cloud Connector |

Both are in `resources:` as `cap-spend-app-destination` and `cap-spend-app-connectivity`
and listed under `cap-spend-app-srv → requires`.

---

## 7. Local Dev Quick-Start

1. Create `default-env.json` at project root (gitignored) with your S/4HANA credentials:

```json
{
  "destinations": [
    {
      "name": "S4D_PP",
      "url": "https://your-s4-host:port",
      "authentication": "BasicAuthentication",
      "username": "YOUR_USER",
      "password": "YOUR_PASS"
    }
  ]
}
```

2. Update `srv/local-destinations.json` with display metadata for the destination picker
   (no credentials — this file can be committed):

```json
[
  {
    "name": "S4D_PP",
    "url": "https://your-s4-host:port",
    "type": "HTTP",
    "proxyType": "OnPremise",
    "authentication": "BasicAuthentication",
    "alias": "s4d",
    "description": "My S/4HANA Dev System",
    "spendLensDest": "true"
  }
]
```

3. Start the dev server:

```bash
cds watch
```

4. Open Settings → Connection Settings, select `S4D_PP` from the destination picker,
   and click **Test Connection**.

---

## 8. Checklist for a New CAP App Using This Pattern

- [ ] Copy `srv/destination-service.cds` + `srv/destination-service.js`
- [ ] Copy `srv/destinations-cache.js`
- [ ] Copy `srv/proxy-handler.js` and `require` it in `server.js`
- [ ] In `package.json` `cds.requires`: remove any hardcoded `API_*` remote service blocks
- [ ] In `mta.yaml`: add `destination` + `connectivity` service resources and require both in `srv`
- [ ] In BTP Cockpit: add custom property `spendLensDest=true` (or your app tag) to each selectable destination
- [ ] Add `default-env.json` (gitignored) for local dev credentials
- [ ] Add `srv/local-destinations.json` (committed, no credentials) for local destination metadata
- [ ] All S/4HANA / backend calls use `executeHttpRequest({ destinationName })` with the name from a DB config row (not hardcoded)
