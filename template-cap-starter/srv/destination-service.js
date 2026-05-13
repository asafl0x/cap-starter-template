const cds = require('@sap/cds');
const { resolveDestinations } = require('./destinations-resolver');
const { buildAlias, populate } = require('./destinations-cache');

module.exports = cds.service.impl(async function () {
  this.on('READ', 'AvailableDestinations', async () => {
    const destinations = await resolveDestinations({ mode: 'auto' });
    populate(destinations);

    return destinations.map(d => ({
      name: d.name,
      url: d.url,
      type: 'HTTP',
      proxyType: d.proxyType || '',
      authentication: d.authentication || '',
      alias: buildAlias(d.name),
      description: '',
      source: d.source || 'local'
    }));
  });

  this.on('getAvailableDestinations', async () => {
    const destinations = await resolveDestinations({ mode: 'auto' });
    return destinations.map(d => ({
      name: d.name,
      url: d.url,
      type: 'HTTP',
      proxyType: d.proxyType || '',
      authentication: d.authentication || '',
      alias: buildAlias(d.name),
      description: '',
      source: d.source || 'local'
    }));
  });
});
