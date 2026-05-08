const cds  = require('@sap/cds');
const express = require('express');
const path = require('path');

cds.on('bootstrap', app => {
  app.use('/app/spendlens', express.static(__dirname + '/app/spendlens/webapp'));
  app.use('/app/lib/vendor', express.static(__dirname + '/node_modules/pptxgenjs/dist'));
  // Serve README for the in-app Help view
  app.get('/app/help-content', (_req, res) =>
    res.type('text/plain; charset=utf-8').sendFile(path.join(__dirname, 'readme.md'))
  );
});

module.exports = cds.server; // Delegate to default server
