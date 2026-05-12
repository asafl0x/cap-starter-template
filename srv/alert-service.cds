// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
using { SpendAlert, SpendAlertHistory } from '../db/schema';

/**
 * Alert management and evaluation service.
 * All authenticated users can read and manage their own alerts.
 * @requires 'authenticated-user' — XSUAA-enforced in production.
 */
@path: '/alerts'
@requires: 'asapio.spendlens.user'
service AlertService {

  // Full CRUD for alert definitions
  entity Alerts    as projection on SpendAlert;
  entity AlertHistory as projection on SpendAlertHistory;

  /** Manually trigger evaluation of all active alerts for the current user. */
  action EvaluateAlerts() returns EvaluateResult;

  /** Dismiss (acknowledge) triggered alerts — resets isTriggered flag. */
  action DismissAlert(alertId : UUID) returns Boolean;

  type EvaluateResult {
    evaluated  : Integer;
    triggered  : Integer;
    dismissed  : Integer;
  }
}
