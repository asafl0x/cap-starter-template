using { AppConfig } from '../db/schema';

/**
 * Configuration service — connection settings and auth mode management.
 * Read: all authenticated users (for status display in nav bar).
 * Write: SpendLens Admin role only.
 */
@path: '/config'
@requires: 'authenticated-user'
service ConfigService {

  @restrict: [
    { grant: 'READ',                          to: 'authenticated-user' },
    { grant: ['CREATE','UPDATE','DELETE'],     to: 'Admin' }
  ]
  entity Config as projection on AppConfig;

  /** Test the current (or supplied) connection parameters against S/4HANA. Admin only. */
  @requires: 'Admin'
  action TestConnection(
    destinationName : String,
    directUrl       : String,
    odataPath       : String,
    authMode        : String,
    serviceUsername : String,
    servicePassword : String
  ) returns TestConnectionResult;

  type TestConnectionResult {
    status      : String(20);  // 'ok' | 'error'
    message     : String(500);
    durationMs  : Integer;
    systemInfo  : String(500); // e.g. S/4HANA version from $metadata
  }

  /** List all available destinations (local or BTP). Admin only. */
  @requires: 'Admin'
  action ListDestinations() returns array of DestinationInfo;

  type DestinationInfo {
    name : String(100);
    url  : String(500);
    authentication : String(50);
    proxyType : String(50);
  }
}
