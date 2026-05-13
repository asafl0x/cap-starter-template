using { cuid, managed } from '@sap/cds/common';

entity AppConfig {
  key configKey       : String(20) default 'main';
  appTitle            : String(120) default 'Starter App';
  appLogoText         : String(30) default 'ASAPIO';
  destinationMode     : String(10) default 'auto'; // auto | local | btp
  destinationName     : String(100) default '';
  apiBasePath         : String(500) default '';
  lastTestStatus      : String(20) default 'untested'; // ok | error | untested
  lastTestMessage     : String(500);
  lastTestDurationMs  : Integer;
  lastTestedAt        : DateTime;
  modifiedAt          : DateTime;
  modifiedBy          : String(100);
}

entity AuditLog {
  key ID              : UUID;
  performedAt         : DateTime not null;
  actor               : String(100) not null;
  entityType          : String(50) not null;
  entityKey           : String(100) not null;
  action              : String(30) not null;
  description         : String(500);
  changes             : LargeString;
}

entity FeatureToggle : cuid, managed {
  code                : String(80) not null;
  enabled             : Boolean default false;
  notes               : String(250);
}
