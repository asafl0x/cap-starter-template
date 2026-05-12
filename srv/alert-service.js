// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
'use strict';
const cds   = require('@sap/cds');
const audit = require('./audit');

const POLL_INTERVAL_MS = parseInt(process.env.SPEND_ALERT_POLL_MS || '900000'); // 15 min default

module.exports = class AlertService extends cds.ApplicationService {

  async init() {
    this.on('EvaluateAlerts', req => this._evaluate(req));
    this.on('DismissAlert',   req => this._dismiss(req));

    // Audit Alert CRUD
    this.after('CREATE', 'Alerts', async (alert, req) => {
      await audit.log({
        actor:      req.user?.id || 'unknown',
        entityType: 'Alert',
        entityKey:  alert.ID,
        action:     'CREATE',
        description: `Alert created: "${alert.label || alert.ID}" — ${alert.dimension}=${alert.dimensionValue}, ${alert.metric} > ${alert.threshold} ${alert.currency} (${alert.period})`,
      });
    });

    this.before('UPDATE', 'Alerts', async req => {
      const { SpendAlert } = cds.db.entities;
      const id = req.params?.[0]?.ID || req.data?.ID;
      if (id) req._alertBefore = await SELECT.one.from(SpendAlert).where({ ID: id });
    });
    this.after('UPDATE', 'Alerts', async (alert, req) => {
      const id = req.params?.[0]?.ID || alert?.ID;
      if (!id) return;
      const changes = audit.diff(req._alertBefore, req.data);
      await audit.log({
        actor:      req.user?.id || 'unknown',
        entityType: 'Alert',
        entityKey:  id,
        action:     'UPDATE',
        description: `Alert updated: "${req._alertBefore?.label || id}"`,
        changes,
      });
    });

    this.before('DELETE', 'Alerts', async req => {
      const { SpendAlert } = cds.db.entities;
      const id = req.params?.[0]?.ID;
      if (id) req._alertBefore = await SELECT.one.from(SpendAlert).where({ ID: id });
    });
    this.after('DELETE', 'Alerts', async (_, req) => {
      const id = req.params?.[0]?.ID;
      await audit.log({
        actor:      req.user?.id || 'unknown',
        entityType: 'Alert',
        entityKey:  id || 'unknown',
        action:     'DELETE',
        description: `Alert deleted: "${req._alertBefore?.label || id}"`,
      });
    });

    // Start polling loop after server is ready
    cds.once('served', () => this._startPolling());

    await super.init();
  }

  // ─── Polling ────────────────────────────────────────────────────────────────

  _startPolling() {
    if (POLL_INTERVAL_MS < 60000) return; // safety: don't poll faster than 1 min
    setInterval(() => this._evaluateAll(), POLL_INTERVAL_MS);
    cds.log('alert-service').info(`Alert polling started — interval ${POLL_INTERVAL_MS / 60000} min`);
  }

  // ─── Evaluation ─────────────────────────────────────────────────────────────

  /** Evaluate all active alerts. Called both by user action and the polling loop. */
  async _evaluate(req) {
    const { SpendAlert } = cds.db.entities;
    const alerts = await SELECT.from(SpendAlert).where({ isActive: true });
    return this._runEvaluation(alerts, req);
  }

  /** Polling loop entry point — delegates to _evaluate with no user context. */
  async _evaluateAll() {
    return this._evaluate(null);
  }

  async _runEvaluation(alerts, req) {
    const { SpendAlert, SpendAlertHistory } = cds.db.entities;
    const spendSvc = await cds.connect.to('SpendService');
    let triggered = 0;
    let dismissed = 0;

    await Promise.all(alerts.map(async alert => {
      const now = new Date().toISOString();
      let actual = null;
      let fetchError = null;

      try {
        actual = await this._fetchMetricValue(alert, spendSvc);
      } catch (err) {
        fetchError = err.message || String(err);
        cds.log('alert-service').error(`Alert ${alert.ID} metric fetch failed: ${fetchError}`);
      }

      try {
        const wasTriggered   = alert.isTriggered;
        const aboveUpper     = actual != null && alert.threshold      != null && actual > Number(alert.threshold);
        const belowLower     = actual != null && alert.thresholdLower != null && actual < Number(alert.thresholdLower);
        const isNowTriggered = !fetchError && (aboveUpper || belowLower);
        const thresholdCrossed = aboveUpper ? Number(alert.threshold) : Number(alert.thresholdLower);

        // Always stamp lastEvaluated so the UI never shows "Not yet evaluated"
        await UPDATE(SpendAlert, alert.ID).with({
          lastEvaluated:   now,
          isTriggered:     isNowTriggered,
          lastTriggered:   isNowTriggered ? now : alert.lastTriggered,
          lastActualValue: actual,
        });

        if (isNowTriggered) {
          triggered++;
          await INSERT.into(SpendAlertHistory).entries({
            ID:             cds.utils.uuid(),
            alert_ID:       alert.ID,
            triggeredAt:    now,
            actualValue:    actual,
            thresholdValue: thresholdCrossed,
            currency:       alert.currency || '',
          });
          if (!wasTriggered && alert.notifyEmail) {
            await this._sendEmailNotification(alert, actual);
          }
        } else if (wasTriggered && !isNowTriggered) {
          dismissed++;
        }
      } catch (err) {
        cds.log('alert-service').error(`Alert ${alert.ID} update failed: ${err.message}`);
      }
    }));

    return { evaluated: alerts.length, triggered, dismissed };
  }

  // ─── Metric fetching ─────────────────────────────────────────────────────────

  async _fetchMetricValue(alert, spendSvc) {
    const { dateFrom, dateTo } = this._periodDates(alert.period);
    // filtersJson (set at save time) wins; fall back to legacy single-dimension field
    const filters = alert.filtersJson ||
      ((alert.dimension && alert.dimensionValue)
        ? JSON.stringify({ [alert.dimension]: [alert.dimensionValue] })
        : '');

    // Map metric key → KpiSummary result field
    const METRIC_FIELD = {
      totalNetAmount:           'totalNetAmount',
      openPOValue:              'openPOValue',
      pendingReleaseValue:      'pendingReleaseValue',
      pendingReleaseCount:      'pendingReleaseCount',
      outstandingInvoiceValue:  'outstandingInvoiceValue',
      overduePOCount:           'overduePOCount',
      overduePOValue:           'overduePOValue',
      unacknowledgedPOCount:    'unacknowledgedPOCount',
      blockedPOCount:           'blockedPOCount',
      blockedPOValue:           'blockedPOValue',
      cashDiscountOpportunity:  'cashDiscountOpportunity',
      activeSupplierCount:      'activeSupplierCount',
      supplierConcentrationPct: 'supplierConcentrationPct',
      fullyInvoicedPct:         'fullyInvoicedPct',
      deliveryCompletionPct:    'deliveryCompletionPct',
      capexAmount:              'capexAmount',
      opexAmount:               'opexAmount',
    };
    const field = METRIC_FIELD[alert.metric];
    if (!field) return 0;

    const res = await spendSvc.send('KpiSummary', {
      dateFrom, dateTo, dateField: alert.dateField || 'CreationDate', filters
    });
    return Number(res?.[field] || 0);
  }

  // ─── Dismiss ────────────────────────────────────────────────────────────────

  async _dismiss(req) {
    const { alertId } = req.data;
    await UPDATE('db.SpendAlert', alertId)
      .with({ isTriggered: false });
    await audit.log({
      actor:      req.user?.id || 'unknown',
      entityType: 'Alert',
      entityKey:  alertId,
      action:     'DISMISS',
      description: 'Alert dismissed (isTriggered reset to false)',
    });
    return true;
  }

  // ─── Email notification ──────────────────────────────────────────────────────

  async _sendEmailNotification(alert, actualValue) {
    // Placeholder — wire to BTP Mail service or SMTP in production.
    // In dev, just log.
    const log = cds.log('alert-service');
    log.info(`ALERT TRIGGERED: [${alert.label || alert.ID}] ` +
      `${alert.dimension}=${alert.dimensionValue} ` +
      `${alert.metric}=${actualValue} ${alert.currency} ` +
      `(threshold: ${alert.threshold}) ` +
      `→ notify: ${alert.notifyEmail}`);
    // TODO: implement actual email via @sap-cloud-sdk or nodemailer
  }

  // ─── Helpers ─────────────────────────────────────────────────────────────────

  _ownerKey(req) {
    return req?.user?.id || 'system';
  }

  /** Convert a period code to absolute from/to dates. */
  _periodDates(period) {
    const now   = new Date();
    const y     = now.getFullYear();
    const m     = now.getMonth(); // 0-based
    const isoDate = d => d.toISOString().split('T')[0];

    switch (period) {
      case 'MTD': {
        return { dateFrom: isoDate(new Date(y, m, 1)), dateTo: isoDate(now) };
      }
      case 'QTD': {
        const qStart = new Date(y, Math.floor(m / 3) * 3, 1);
        return { dateFrom: isoDate(qStart), dateTo: isoDate(now) };
      }
      case 'YTD': {
        return { dateFrom: `${y}-01-01`, dateTo: isoDate(now) };
      }
      case 'ROLLING90D': {
        const from = new Date(now);
        from.setDate(from.getDate() - 90);
        return { dateFrom: isoDate(from), dateTo: isoDate(now) };
      }
      default:
        return { dateFrom: undefined, dateTo: undefined };
    }
  }
};
