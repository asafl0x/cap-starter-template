const cds = require('@sap/cds');
const express = require('express');

cds.on('bootstrap', app => {
  // Serve spend-cockpit UI5 app at /app/spendlens
  app.use('/app/spendlens', express.static(__dirname + '/app/spend-cockpit/webapp'));
  // Serve config UI5 app at /app/spendlens/config
  app.use('/app/spendlens/config', express.static(__dirname + '/app/config/webapp'));
});

module.exports = cds.server; // Delegate to default server
