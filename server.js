const cds = require('@sap/cds');
const express = require('express');

cds.on('bootstrap', app => {
  // Single app serving all views (dashboard, po-list, alerts, risk, settings)
  app.use('/app/spendlens', express.static(__dirname + '/app/spend-cockpit/webapp'));
});

module.exports = cds.server; // Delegate to default server
