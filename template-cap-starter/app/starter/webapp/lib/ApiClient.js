sap.ui.define([], function () {
  'use strict';

  async function request(url, options = {}) {
    const response = await fetch(url, {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      },
      body: options.body ? JSON.stringify(options.body) : undefined
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    if (response.status === 204) {
      return null;
    }

    return response.json();
  }

  function configEntityPath() {
    return "/config/Config(configKey='main')";
  }

  function testConnectionPath(destinationName, apiBasePath) {
    const encodedDestination = encodeURIComponent(destinationName || '');
    const encodedPath = encodeURIComponent(apiBasePath || '/');
    return `/config/TestConnection(destinationName='${encodedDestination}',apiBasePath='${encodedPath}')`;
  }

  return {
    loadConfig: () => request(configEntityPath()),
    saveConfig: data => request(configEntityPath(), { method: 'PATCH', body: data }),
    testConnection: (destinationName, apiBasePath) => request(testConnectionPath(destinationName, apiBasePath)),
    listDestinations: () => request('/config/ListDestinations()')
  };
});
