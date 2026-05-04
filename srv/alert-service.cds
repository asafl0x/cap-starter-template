using { SpendAlert, SpendAlertHistory } from '../db/schema';

/**
 * Alert management and evaluation service.
 * SpendAdmin and SpendManager roles can create/edit alerts.
 * SpendViewer can only read alerts (not modify).
 */
@path: '/alerts'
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
