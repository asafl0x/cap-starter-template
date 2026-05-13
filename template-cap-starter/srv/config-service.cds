using { AppConfig } from '../db/schema';

@path: '/config'
@requires: 'asapio.template.user'
service ConfigService {
  entity Config as projection on AppConfig;

  action TestConnection(
    destinationName : String,
    apiBasePath     : String
  ) returns TestConnectionResult;

  action ListDestinations() returns array of DestinationInfo;

  type TestConnectionResult {
    status      : String(20);
    message     : String(500);
    durationMs  : Integer;
    systemInfo  : String(500);
  }

  type DestinationInfo {
    name           : String(100);
    url            : String(500);
    authentication : String(50);
    proxyType      : String(50);
    source         : String(10);
  }
}
