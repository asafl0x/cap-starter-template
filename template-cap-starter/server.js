const cds = require('@sap/cds');
const express = require('express');

cds.on('bootstrap', app => {
  app.use('/app/starter', express.static(__dirname + '/app/starter/webapp'));
  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });
});

module.exports = cds.server;
