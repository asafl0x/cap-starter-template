const cds = require('@sap/cds');
const express = require('express');

cds.on('bootstrap', app => {
  app.use('/app/spendlens', express.static(__dirname + '/app/spendlens/webapp'));
});

module.exports = cds.server; // Delegate to default server
