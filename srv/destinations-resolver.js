// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
'use strict';
/**
 * Shared destination resolution logic.
 *
 * Local mode  → reads default-env.json (project root) via fs — never cached.
 * BTP mode    → queries the BTP Destination Service; returns all HTTP destinations.
 *
 * Mode resolution:
 *   'local' → always use default-env.json
 *   'btp'   → always use BTP Destination Service
 *   'auto'  → detect via VCAP_SERVICES or hybrid CDS bindings (default)
 *
 * default-env.json is gitignored (default-*.json rule) and holds both destination
 * metadata (url, authentication type) and credentials (username, password).
 * It is the single source of truth for local dev.
 */
const fs   = require('fs');
const path = require('path');

const DEFAULT_ENV_PATH = path.join(__dirname, '..', 'default-env.json');

/** Returns true only when running on BTP (VCAP_SERVICES has actual service bindings). */
function isBtpMode() {
  try {
    if (Object.keys(JSON.parse(process.env.VCAP_SERVICES || '{}')).length > 0) return true;
  } catch { /* malformed — treat as local */ }
  const cds = require('@sap/cds');
  return Object.entries(cds.env.requires || {}).some(
    ([k, v]) => k.toLowerCase().includes('destination') && v?.credentials
  );
}

/** Build a stable proxy alias from a destination name. ERD_PP → erd, S4D_PP → s4d */
function buildAlias(name) {
  const first   = String(name || '').split(/[_\-\s]+/)[0] || String(name);
  const cleaned = first.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (cleaned.length >= 2) return cleaned;
  return String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'system';
}

/**
 * Read default-env.json fresh each call (fs, not require — avoids Node module cache).
 * Returns the destinations array, or [] if the file is absent or unparseable.
 */
function readDefaultEnv() {
  try {
    const parsed = JSON.parse(fs.readFileSync(DEFAULT_ENV_PATH, 'utf8'));
    return Array.isArray(parsed.destinations) ? parsed.destinations : [];
  } catch { return []; }
}

/**
 * Resolve all available destinations.
 *
 * @param {string|undefined} jwt   Optional Bearer JWT for principal-propagation-aware lookups.
 * @param {string} [mode='auto']   'auto' | 'local' | 'btp'
 * @returns {Promise<DestinationEntry[]>}
 */
async function resolveDestinations(jwt, mode = 'auto') {
  const useLocal = mode === 'local' || (mode === 'auto' && !isBtpMode());

  if (useLocal) {
    return readDefaultEnv().map(d => ({
      name:           d.name                                    || '',
      url:            d.url                                     || '',
      type:           d.Type           || d.type                || 'HTTP',
      proxyType:      d.ProxyType      || d.proxyType           || '',
      authentication: d.Authentication || d.authentication      || '',
      alias:          d.alias          || buildAlias(d.name),
      description:    d.Description   || d.description          || '',
      source:         'local',
    }));
  }

  const { getAllDestinationsFromDestinationService } = require('@sap-cloud-sdk/connectivity');
  const all = jwt
    ? await getAllDestinationsFromDestinationService({ jwt })
    : await getAllDestinationsFromDestinationService();

  return all
    .filter(d => (d.type || d.originalProperties?.Type || 'HTTP').toUpperCase() === 'HTTP')
    .map(d => ({
      name:           d.name           || '',
      url:            d.url            || '',
      type:           d.type           || d.originalProperties?.Type           || 'HTTP',
      proxyType:      d.proxyType      || d.originalProperties?.ProxyType      || '',
      authentication: d.authentication || d.originalProperties?.Authentication || '',
      alias:          buildAlias(d.name),
      description:    d.originalProperties?.Description || '',
      source:         'btp',
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

module.exports = { isBtpMode, resolveDestinations, readDefaultEnv, DEFAULT_ENV_PATH };
