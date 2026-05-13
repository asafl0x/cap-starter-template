const cds = require('@sap/cds');

class AuditService extends cds.ApplicationService {
  async init() {
    this.before('READ', 'Logs', req => {
      if (!req.user?.is('asapio.template.admin')) {
        req.reject(403, 'Admin role is required to read audit logs.');
      }
    });

    return super.init();
  }
}

module.exports = AuditService;
