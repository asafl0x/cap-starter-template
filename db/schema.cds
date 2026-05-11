using { cuid, managed } from '@sap/cds/common';

// ─── Auth Mode 3: Built-in user / role management ───────────────────────────
// Only used when SPEND_AUTH_MODE=service. Ignored for basic/principal modes.

/** Application users managed by the app (service-user auth mode only). */
entity AppUser : cuid, managed {
  username     : String(100) not null;
  passwordHash : String(255) not null; // bcrypt
  displayName  : String(200);
  email        : String(200);
  isActive     : Boolean default true;
  lastLogin    : DateTime;
  roles        : Composition of many AppUserRole on roles.user = $self;
}

/** Roles assigned to an app user. One user may hold multiple roles. */
entity AppUserRole : cuid {
  user         : Association to AppUser;
  role         : String(20) not null; // 'SpendAdmin' | 'SpendViewer' | 'SpendManager'
  scopes       : Composition of many AppUserScope on scopes.userRole = $self;
}

/** Org-unit scoping per role assignment (empty = all units visible). */
entity AppUserScope : cuid {
  userRole     : Association to AppUserRole;
  dimension    : String(20) not null; // 'CompanyCode' | 'Plant' | 'PurchasingOrg'
  value        : String(10) not null; // e.g. '1000', '0603', 'EURP'
}

// ─── Spend Alerts ────────────────────────────────────────────────────────────

/** Threshold alert definitions. Each alert watches one dimension/metric/period combo. */
entity SpendAlert : cuid, managed {
  // What to watch
  dimension      : String(30); // 'Plant'|'CompanyCode'|'Supplier'|'MaterialGroup'|'PurchasingOrg'|'PurchasingGroup'; null = global
  dimensionValue : String(20); // e.g. '0603'
  metric         : String(30) not null; // 'totalNetAmount'|'openPOValue'|'pendingReleaseValue'|'fullyInvoicedPct'|...
  // Thresholds — upper and/or lower; at least one must be non-null
  threshold      : Decimal(18,2); // UPPER limit: alert if metric > threshold
  thresholdLower : Decimal(18,2); // LOWER limit: alert if metric < thresholdLower
  currency       : String(5) default '';
  // When
  period         : String(20)   not null default 'MTD'; // 'MTD'|'QTD'|'YTD'|'ROLLING90D'
  dateField      : String(25)   not null default 'CreationDate'; // 'CreationDate'|'LastChangeDateTime'
  // State
  isActive       : Boolean default true;
  isTriggered    : Boolean default false; // currently above threshold
  lastEvaluated  : DateTime;
  lastTriggered  : DateTime;
  // Auto-refresh: 0 = manual only; minimum 15 when > 0
  refreshIntervalMinutes : Integer default 0;
  // Visual limit indicator
  warnAt          : Integer default 80;    // warn at % of threshold (1–100); 0 = off
  lastActualValue : Decimal(18,2);         // last evaluated metric value (populated by EvaluateAlerts)
  // Notification
  notifyEmail    : String(200);
  // Who created (for basic/principal modes: SAP user ID; for service mode: AppUser.ID)
  ownerKey       : String(100);
  label          : String(200); // user-defined human label
  history        : Composition of many SpendAlertHistory on history.alert = $self;
}

/** Immutable log of each threshold breach. */
entity SpendAlertHistory : cuid {
  alert          : Association to SpendAlert;
  triggeredAt    : DateTime not null;
  actualValue    : Decimal(18,2);
  thresholdValue : Decimal(18,2);
  currency       : String(5);
}

// ─── Audit Log ───────────────────────────────────────────────────────────────

/**
 * Append-only record of every write action in the app.
 * Covers: AppConfig changes, SpendAlert CRUD + dismiss, AppUser CRUD + password reset.
 * Alert evaluation state (isTriggered) is not logged here — SpendAlertHistory covers that.
 */
entity AuditLog {
  key ID          : UUID;
  performedAt     : DateTime   not null;
  actor           : String(100) not null;  // req.user.id or 'system'
  entityType      : String(50)  not null;  // 'Config' | 'Alert' | 'User'
  entityKey       : String(100) not null;  // primary key of the affected row
  action          : String(30)  not null;  // 'CREATE' | 'UPDATE' | 'DELETE' | 'TEST_CONNECTION' | 'DISMISS' | 'SET_PASSWORD'
  description     : String(500);           // human-readable summary
  changes         : LargeString;           // JSON {field: {old, new}} — populated for UPDATE
}

// ─── App Session (service-user mode) ────────────────────────────────────────

/** Short-lived session tokens for service-user auth mode. */
entity AppSession : cuid {
  user       : Association to AppUser;
  token      : String(255) not null; // secure random, hashed
  expiresAt  : DateTime    not null;
  ipAddress  : String(45);
}

// ─── Connection & Auth Configuration ────────────────────────────────────────

/**
 * Singleton config row (key = 'main').
 * Replaces SPEND_AUTH_MODE env var — the UI writes here, CAP reads on each request.
 */
entity AppConfig {
  key configKey       : String(20) default 'main';
  // Connection
  destinationName     : String(100) not null default 'S4D_PP';
  directUrl           : String(500);       // optional: bypass BTP connectivity (dev/on-prem)
  odataPath           : String(500) default '/sap/opu/odata4/sap/api_purchaseorder_2/srvd_a2x/sap/purchaseorder/0001';
  // Auth
  authMode            : String(20)  not null default 'basic'; // 'basic'|'principal'|'service'
  serviceUsername     : String(100);       // service-user mode only
  servicePassword     : String(500);       // service-user mode only — AES-256-GCM encrypted at rest
  // Connection test result (written by TestConnection action)
  lastTestStatus      : String(20)  default 'untested'; // 'ok'|'error'|'untested'
  lastTestMessage     : String(500);
  lastTestDurationMs  : Integer;
  lastTestedAt        : DateTime;
  modifiedAt          : DateTime;
  modifiedBy          : String(100);
  // Navigation / Deep Links
  enableDeepLinks     : Boolean default false;
  deepLinkType        : String(10) default 'sapgui';  // 'sapgui' | 'fiori'
  deepLinkBaseUrl     : String(500);   // SAP GUI for HTML or Fiori Launchpad base URL
  sapClient           : String(5);     // SAP client number — appended as ?sap-client=
  // CapEx/OpEx classification: comma-separated AccountAssignmentCategory values treated as CapEx
  capexCategories     : String(200) default 'A,P,Q';
  // Org-unit label map: JSON { "CompanyCode": {"1000":"IDES AG"}, "Plant": {}, ... }
  orgUnitLabels       : String(5000);
}
