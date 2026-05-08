const cds = require('@sap/cds');
const express = require('express');

cds.on('bootstrap', app => {
  app.use('/app/spendlens', express.static(__dirname + '/app/spendlens/webapp'));
  app.use('/app/lib/vendor', express.static(__dirname + '/node_modules/pptxgenjs/dist'));
});

module.exports = cds.server; // Delegate to default server
