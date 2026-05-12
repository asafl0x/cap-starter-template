// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
using { AppConfig } from '../db/schema';

/**
 * Configuration service — connection settings management.
 * All authenticated SpendLens users can read and write settings.
 */
@path: '/config'
@requires: 'asapio.spendlens.user'
service ConfigService {

  entity Config as projection on AppConfig;

  /** Test the current (or supplied) connection parameters against S/4HANA. */
  action TestConnection(
    destinationName : String,
    odataPath       : String
  ) returns TestConnectionResult;

  type TestConnectionResult {
    status      : String(20);  // 'ok' | 'error'
    message     : String(500);
    durationMs  : Integer;
    systemInfo  : String(500);
  }

  /** Check whether the BTP Destination Service is reachable. */
  action TestBtpAvailability() returns BtpAvailabilityResult;

  type BtpAvailabilityResult {
    available : Boolean;
    message   : String(500);
  }

  /** List all available destinations (local or BTP). */
  action ListDestinations() returns array of DestinationInfo;

  type DestinationInfo {
    name           : String(100);
    url            : String(500);
    authentication : String(50);
    proxyType      : String(50);
    source         : String(10);  // 'local' | 'btp'
  }

  /** Read default-env.json destinations array (local dev). */
  action ReadLocalDestinations() returns { content : String };

  /** Write default-env.json destinations array (local dev). */
  action WriteLocalDestinations(content : String) returns WriteLocalDestResult;

  type WriteLocalDestResult {
    success : Boolean;
    message : String(500);
  }
}
