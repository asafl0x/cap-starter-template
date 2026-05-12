const cds = require('@sap/cds');
const path = require('path');
const {
  getAllDestinationsFromDestinationService
} = require('@sap-cloud-sdk/connectivity');
const destinationsCache = require('./destinations-cache');

function isLocalEnv() {
  if (process.env.VCAP_SERVICES) return false;
  const requires  = cds.env.requires || {};
  const destCreds = Object.entries(requires).some(
    ([k, v]) => (k === 'destinations' || k.toLowerCase().includes('destination')) && v?.credentials
  );
  if (destCreds) return false;
  return true;
}

/**
 * Extract bearer token from the incoming CAP request if present.
 * The SAP Cloud SDK uses the JWT context to resolve subscriber/provider destinations.
 */
function extractJwt(req) {
  const authHeader =
    req?.http?.req?.headers?.authorization ||
    req?._.req?.headers?.authorization ||
    '';

  if (!authHeader || typeof authHeader !== 'string') return undefined;

  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  return match ? match[1] : undefined;
}

/**
 * Build a stable alias from destination name.
 * Example:
 *   PurchaseRequisitionAPIV4BuildApp -> purchaserequisitionapiv4buildapp
 *   ERD_PP -> erd
 */
function buildAlias(name) {
  if (!name) return 'system';

  const firstToken = String(name).split(/[_\-\s]+/)[0] || String(name);

  const cleaned = firstToken
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

  if (cleaned && cleaned.length >= 2) return cleaned;

  return String(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'system';
}

/**
 * Check custom destination property spendLensDest=true.
 * SAP Cloud SDK destination objects expose original destination properties.
 */
function isEligibleDestination(destination) {
  const original = destination?.originalProperties || {};

  return String(original.spendLensDest || '')
    .trim()
    .toLowerCase() === 'true';
}

/**
 * Map SDK destination object to the response shape.
 */
function toResponseRow(destination) {
  const original = destination?.originalProperties || {};

  return {
    name: destination.name || '',
    url: destination.url || '',
    type: destination.type || original.Type || '',
    proxyType: destination.proxyType || original.ProxyType || '',
    authentication: destination.authentication || original.Authentication || '',
    alias: buildAlias(destination.name || ''),
    description: original.Description || ''
  };
}

module.exports = cds.service.impl(function () {
  const { AvailableDestinations } = this.entities;

  async function resolveDestinations(req) {
    if (isLocalEnv()) {
      // Proxy-handler already loaded the cache from local-destinations.json at bootstrap.
      // Re-read to always reflect latest file changes during development.
      destinationsCache.loadFromLocal();
      return Array.from(
        new Map(
          require(path.join(__dirname, 'local-destinations.json'))
            .map(d => [d.alias, d])
        ).values()
      );
    }

    const jwt = extractJwt(req);
    const destinations = jwt
      ? await getAllDestinationsFromDestinationService({ jwt })
      : await getAllDestinationsFromDestinationService();

    const filtered = destinations
      .filter(isEligibleDestination)
      .map(toResponseRow)
      .sort((a, b) => a.name.localeCompare(b.name));

    // Keep the proxy cache in sync with the latest BTP destination list
    destinationsCache.populate(filtered);

    return filtered;
  }

  this.on('getAvailableDestinations', async (req) => {
    try {
      return await resolveDestinations(req);
    } catch (error) {
      req.error(500, `Failed to retrieve destinations: ${error.message}`);
    }
  });

  /**
   * Optional convenience: allow direct READ on the entity as well.
   * Then the UI can call:
   *   /destination-browser/AvailableDestinations
   * instead of the function import.
   */
  this.on('READ', AvailableDestinations, async (req) => {
    try {
      return await resolveDestinations(req);
    } catch (error) {
      req.error(500, `Failed to retrieve destinations: ${error.message}`);
    }
  });
});