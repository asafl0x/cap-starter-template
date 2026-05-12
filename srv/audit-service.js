// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
'use strict';
const cds = require('@sap/cds');

module.exports = class AuditService extends cds.ApplicationService {
  async init() {
    // No write operations — read-only pass-through to the AuditLog entity.
    await super.init();
  }
};
