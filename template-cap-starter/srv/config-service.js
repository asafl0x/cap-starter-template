const cds = require('@sap/cds');
const { executeHttpRequest } = require('@sap-cloud-sdk/http-client');
const { getDestination } = require('@sap-cloud-sdk/connectivity');
const { resolveDestinations } = require('./destinations-resolver');
const { log, diff } = require('./audit');

class ConfigService extends cds.ApplicationService {
  async init() {
    this.on('ListDestinations', async req => this._listDestinations(req));
    this.on('TestConnection', async req => this._testConnection(req));

    this.before(['CREATE', 'UPDATE'], 'Config', req => {
      req.data.modifiedAt = new Date().toISOString();
      req.data.modifiedBy = req.user?.id || 'anonymous';
    });

    this.before('UPDATE', 'Config', async req => {
      req._before = await SELECT.one.from('AppConfig').where({ configKey: req.data.configKey || 'main' });
    });

    cds.once('served', async () => {
      await this._ensureDefaultConfig();
    });

    this.after('UPDATE', 'Config', async (_data, req) => {
      const tx = cds.tx(req);
      const changes = diff(req._before || {}, req.data || {});
      await log({
        tx,
        actor: req.user?.id,
        entityType: 'Config',
        entityKey: req.data.configKey || 'main',
        action: 'UPDATE',
        description: 'Updated application configuration',
        changes
      });
    });

    return super.init();
  }

  async _ensureDefaultConfig() {
    const db = await cds.connect.to('db');
    const existing = await db.run(SELECT.one.from('AppConfig').where({ configKey: 'main' }));
    if (!existing) {
      await db.run(INSERT.into('AppConfig').entries({ configKey: 'main' }));
    }
  }

  async _listDestinations(req) {
    const mode = req.data?.destinationMode || 'auto';
    return resolveDestinations({ mode });
  }

  async _testConnection(req) {
    const destinationName = req.data.destinationName;
    const apiBasePath = req.data.apiBasePath || '/';
    const started = Date.now();

    try {
      const destination = await getDestination({ destinationName });
      if (!destination) {
        return {
          status: 'error',
          message: `Destination not found: ${destinationName}`,
          durationMs: Date.now() - started,
          systemInfo: ''
        };
      }

      const response = await executeHttpRequest(
        destination,
        { method: 'GET', url: apiBasePath },
        { fetchCsrfToken: false }
      );

      return {
        status: 'ok',
        message: `Connection test succeeded (${response.status})`,
        durationMs: Date.now() - started,
        systemInfo: destination.url || ''
      };
    } catch (error) {
      return {
        status: 'error',
        message: error.message || 'Connection test failed',
        durationMs: Date.now() - started,
        systemInfo: ''
      };
    }
  }
}

module.exports = ConfigService;
