using { AppConfig } from '../db/schema';

/**
 * Configuration service — connection settings and auth mode management.
 * Protected: only SpendAdmin can write. All authenticated users can read (for status display).
 */
@path: '/config'
service ConfigService {

  entity Config as projection on AppConfig;

  /** Test the current (or supplied) connection parameters against S/4HANA. */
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
}
