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
    username        : String,  // optional basic-auth credentials for direct-URL tests (never stored)
    password        : String
  ) returns TestConnectionResult;

  type TestConnectionResult {
    status      : String(20);  // 'ok' | 'error'
    message     : String(500);
    durationMs  : Integer;
    systemInfo  : String(500);
  }

  /** List all available destinations (local or BTP). Admin only. */
  @requires: 'Admin'
  action ListDestinations() returns array of DestinationInfo;

  type DestinationInfo {
    name           : String(100);
    url            : String(500);
    authentication : String(50);
    proxyType      : String(50);
  }

  /** Read default-env.json for local destination editing (dev mode only). Admin only. */
  @requires: 'Admin'
  action ReadLocalDestinations() returns { content : String };

  /** Write default-env.json for local destination editing (dev mode only). Admin only. */
  @requires: 'Admin'
  action WriteLocalDestinations(content : String) returns WriteLocalDestResult;

  type WriteLocalDestResult {
    success : Boolean;
    message : String(500);
  }
}
