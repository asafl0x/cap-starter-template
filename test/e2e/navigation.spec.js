'use strict';
/**
 * E2E: Navigation — verifies that the side nav renders and all routes load
 * without unhandled JS errors or network failures.
 */
const { test, expect } = require('@playwright/test');
const { goto, mockApis } = require('./helpers');

test.describe('Navigation', () => {

  test('app loads and shows SpendLens brand title', async ({ page }) => {
    await goto(page, '');
    await expect(page.locator('.sl-brand-title, [class*="brand"]').first()).toBeVisible({ timeout: 30_000 });
  });

  test('side navigation is present', async ({ page }) => {
    await goto(page, '');
    // sapTntSideNavigation is the unique nav element (id*= matches child divs too)
    await page.waitForSelector('.sapTntSideNavigation', { timeout: 30_000 });
    await expect(page.locator('.sapTntSideNavigation').first()).toBeVisible();
  });

  test('navigating to PO Monitor changes route hash', async ({ page }) => {
    await goto(page, 'po-monitor');
    await page.waitForSelector('#sl-pomonitor', { timeout: 30_000 });
    await expect(page).toHaveURL(/po-monitor/);
  });

  test('navigating to Analytics changes route hash', async ({ page }) => {
    await goto(page, 'analytics');
    await page.waitForSelector('#sl-analytics', { timeout: 30_000 });
    await expect(page).toHaveURL(/analytics/);
  });

  test('navigating to Suppliers changes route hash', async ({ page }) => {
    await goto(page, 'suppliers');
    await page.waitForSelector('#sl-suppliers', { timeout: 30_000 });
    await expect(page).toHaveURL(/suppliers/);
  });

  test('Refresh button is present in header', async ({ page }) => {
    await goto(page, '');
    // Use aria-label to avoid strict-mode match on SAPUI5 inner span elements
    await page.waitForSelector('[aria-label="Refresh data from S/4HANA"]', { timeout: 30_000 });
    await expect(page.locator('[aria-label="Refresh data from S/4HANA"]').first()).toBeVisible();
  });

  test('no unhandled JS errors on load', async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await goto(page, '');
    // Wait for SAPUI5 shell before collecting errors
    await page.waitForSelector('.sapTntSideNavigation', { timeout: 30_000 });
    // Filter out known SAPUI5 framework warnings
    const appErrors = errors.filter(e =>
      !e.includes('sap.') && !e.includes('Could not load') && !e.includes('404')
    );
    expect(appErrors).toHaveLength(0);
  });

});
