// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
const cds  = require('@sap/cds');
const express = require('express');
const path = require('path');

try {
  const { setLogLevel } = require('@sap-cloud-sdk/util');
  setLogLevel('warn', 'env-destination-accessor', 'destination-accessor', 'environment-accessor');
} catch { /* SDK logger not available — ignore */ }

// Registers /backend-proxy/:alias/* — alias-based HTTP proxy to any BTP destination.
// Local mode: forwards directly to URLs in srv/local-destinations.json.
// BTP mode:   routes through SAP Cloud SDK + Connectivity service.
require('./srv/proxy-handler');

cds.on('bootstrap', app => {
  app.use('/app/spendlens', express.static(__dirname + '/app/spendlens/webapp'));
  app.use('/app/lib/vendor', express.static(__dirname + '/node_modules/pptxgenjs/dist'));
  app.get('/app/help-content', (_req, res) =>
    res.type('text/plain; charset=utf-8').sendFile(path.join(__dirname, 'readme.md'))
  );
  app.get('/app/techdoc', (_req, res) =>
    res.type('text/plain; charset=utf-8').sendFile(path.join(__dirname, 'techdoc.md'))
  );
});

module.exports = cds.server; // Delegate to default server
