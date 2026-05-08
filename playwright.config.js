// @ts-check
'use strict';

const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './test/e2e',
  timeout: 30_000,
  expect: { timeout: 8_000 },
  fullyParallel: false,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL:     'http://localhost:4004',
    channel:     'chromium',
    headless:    true,
    viewport:    { width: 1440, height: 900 },
    screenshot:  'only-on-failure',
    trace:       'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: {
    command:  'node server.js',
    url:      'http://localhost:4004',
    reuseExistingServer: true,
    timeout:  30_000,
  },
});
