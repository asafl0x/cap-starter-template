// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
const http = require('http');
const https = require('https');
const { URL } = require('url');
const cds = require('@sap/cds');
const destinationsCache = require('./destinations-cache');

/**
 * True only when running on a developer's local machine with no BTP service bindings.
 *
 * Set env var FORCE_DIRECT_PROXY=true to always use direct TCP (requires VPN / direct network access).
 */
function isLocalEnv() {
  if (process.env.FORCE_DIRECT_PROXY === 'true') return true;
  if (process.env.VCAP_SERVICES) return false;
  const destCreds = cds.env.requires?.destinations?.credentials ||
    cds.env.requires?.['eventstudio_cap-destination']?.credentials;
  if (destCreds) return false;
  return true;
}

/**
 * Local dev: pipe the request directly to the on-premise URL.
 * Supports self-signed certificates (rejectUnauthorized: false).
 */
function proxyDirect(destUrl, subPath, req, res) {
  return new Promise((resolve, reject) => {
    const target = new URL(destUrl.replace(/\/$/, '') + subPath);
    const lib = target.protocol === 'https:' ? https : http;

    const options = {
      hostname: target.hostname,
      port: target.port || (target.protocol === 'https:' ? 443 : 80),
      path: target.pathname + target.search,
      method: req.method,
      headers: { ...req.headers, host: target.host },
      rejectUnauthorized: false
    };

    const proxyReq = lib.request(options, proxyRes => {
      res.writeHead(proxyRes.statusCode, proxyRes.headers);
      proxyRes.pipe(res);
      proxyRes.on('end', resolve);
    });

    proxyReq.on('error', err => {
      if (!res.headersSent) res.status(502).json({ error: err.message });
      reject(err);
    });

    req.pipe(proxyReq);
  });
}

/**
 * BTP / hybrid: use SAP Cloud SDK executeHttpRequest.
 *
 * Pass only { destinationName } — the SDK resolves the destination using its own
 * client credentials and routes OnPremise destinations through the CC proxy
 * (localhost:20003 in hybrid/BAS mode via SSH tunnel).
 * No user JWT or technical token needed; the SDK handles auth internally.
 */
async function proxyViaSdk(dest, subPath, req, res) {
  const { executeHttpRequest } = require('@sap-cloud-sdk/http-client');

  // Only buffer body for methods that carry one
  const hasBody = !['GET', 'HEAD', 'DELETE', 'OPTIONS'].includes(req.method.toUpperCase());
  let body = Buffer.alloc(0);
  if (hasBody) {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    body = Buffer.concat(chunks);
  }

  const ALLOWED_HEADERS = new Set([
    'content-type', 'accept', 'accept-language',
    'x-csrf-token', 'x-requested-with',
    'sap-client', 'sap-language',
    'if-match', 'if-none-match', 'etag',
    'prefer'
  ]);
  const headers = {};
  Object.entries(req.headers).forEach(([k, v]) => {
    if (ALLOWED_HEADERS.has(k.toLowerCase())) headers[k] = v;
  });

  // Strip leading slash — SDK base URL ends with '/', prepending '/' causes double slash
  const cleanPath = subPath.startsWith('/') ? subPath.slice(1) : subPath;

  const response = await executeHttpRequest(
    { destinationName: dest.name },
    {
      method: req.method,
      url: cleanPath,
      headers,
      data: body.length > 0 ? body : undefined,
      responseType: 'arraybuffer'
    },
    { fetchCsrfToken: false }
  );

  // Forward response — skip encoding/connection headers (SDK handles decompression)
  const skipHeaders = new Set(['transfer-encoding', 'connection', 'content-encoding']);
  res.status(response.status);
  Object.entries(response.headers || {}).forEach(([k, v]) => {
    if (!skipHeaders.has(k.toLowerCase())) res.setHeader(k, v);
  });
  res.end(response.data);
}

cds.on('bootstrap', app => {
  if (isLocalEnv()) {
    destinationsCache.loadFromLocal();
    console.log('[proxy] Local/direct mode – destinations loaded from default-env.json');
  } else {
    const connCreds = cds.env.requires?.connectivity?.credentials ||
      cds.env.requires?.['eventstudio_cap-connectivity']?.credentials;
    if (!connCreds) {
      console.warn('[proxy] ⚠️  Connectivity service NOT bound. On-premise destinations will fail.');
      console.warn('[proxy]     Run: cds bind --to eventstudio_cap-connectivity');
    }
  }

  app.all('/backend-proxy/:alias/*subpath', async (req, res) => {
    const { alias } = req.params;
    // Strip /backend-proxy/<alias> prefix; keep path + query string
    const prefixLen = `/backend-proxy/${alias}`.length;
    const subPath = req.originalUrl.slice(prefixLen) || '/';

    const dest = destinationsCache.getByAlias(alias);
    if (!dest) {
      return res.status(404).json({ error: `Unknown destination alias: ${alias}` });
    }

    try {
      if (isLocalEnv()) {
        await proxyDirect(dest.url, subPath, req, res);
      } else {
        await proxyViaSdk(dest, subPath, req, res);
      }
    } catch (err) {
      const detail = err.cause?.message || err.response?.data?.toString() || err.message;
      console.error(`[proxy] ${alias} → ${dest.name}: ${detail}`);
      if (err.cause) console.error(`[proxy] cause:`, err.cause);
      if (!res.headersSent) res.status(502).json({ error: detail });
    }
  });
});
