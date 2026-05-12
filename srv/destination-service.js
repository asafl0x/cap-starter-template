// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
'use strict';
const cds = require('@sap/cds');
const { resolveDestinations } = require('./destinations-resolver');
const destinationsCache        = require('./destinations-cache');

function extractJwt(req) {
  const auth = req?.http?.req?.headers?.authorization || req?._.req?.headers?.authorization || '';
  const m    = auth.match(/^Bearer\s+(.+)$/i);
  return m ? m[1] : undefined;
}

module.exports = cds.service.impl(function () {
  const { AvailableDestinations } = this.entities;

  async function resolve(req) {
    const savedConfig = await SELECT.one.from(cds.db.entities.AppConfig).where({ configKey: 'main' });
    const mode  = savedConfig?.destinationMode || 'auto';
    const dests = await resolveDestinations(extractJwt(req), mode);
    destinationsCache.populate(dests);
    return dests;
  }

  this.on('getAvailableDestinations', async req => {
    try { return await resolve(req); }
    catch (e) { req.error(500, `Failed to retrieve destinations: ${e.message}`); }
  });

  this.on('READ', AvailableDestinations, async req => {
    try { return await resolve(req); }
    catch (e) { req.error(500, `Failed to retrieve destinations: ${e.message}`); }
  });
});
