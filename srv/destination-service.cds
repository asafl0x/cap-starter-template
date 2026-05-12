using { cuid } from '@sap/cds/common';

service DestinationBrowserService @(path:'/destination-browser') {

  @readonly
  entity AvailableDestinations {
    key name           : String(255);
        url            : String(2048);
        type           : String(100);
        proxyType      : String(100);
        authentication : String(100);
        alias          : String(100);
        description    : String(500);
  }

  function getAvailableDestinations() returns array of AvailableDestinations;
}