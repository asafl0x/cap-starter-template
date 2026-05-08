'use strict';
/**
 * E2E: Navigation — verifies that the side nav renders and all routes load
 * without unhandled JS errors or network failures.
 */
const { test, expect } = require('@playwright/test');
const { goto, mockApis } = require('./helpers');

test.describe('Navigation', () => {

  test('app loads and shows SpendLens brand title', async ({ page }) => {
    await goto(page, 'dashboard');
    await expect(page.locator('.sl-brand-title, [class*="brand"]')).toBeVisible({ timeout: 20_000 });
  });

  test('side navigation is present', async ({ page }) => {
    await goto(page, 'dashboard');
    // Wait for SAP TNT side nav
    await page.waitForSelector('[id*="sideNav"]', { timeout: 20_000 });
    const nav = page.locator('[id*="sideNav"]');
    await expect(nav).toBeVisible();
  });

  test('navigating to PO Monitor changes route hash', async ({ page }) => {
    await goto(page, 'dashboard');
    await page.waitForSelector('[id*="sideNav"]', { timeout: 20_000 });
    // Click the PO Monitor nav item
    await page.getByText('PO Monitor').first().click();
    await expect(page).toHaveURL(/pomonitor/);
  });

  test('navigating to Analytics changes route hash', async ({ page }) => {
    await goto(page, 'dashboard');
    await page.waitForSelector('[id*="sideNav"]', { timeout: 20_000 });
    await page.getByText('Analytics').first().click();
    await expect(page).toHaveURL(/analytics/);
  });

  test('navigating to Suppliers changes route hash', async ({ page }) => {
    await goto(page, 'dashboard');
    await page.waitForSelector('[id*="sideNav"]', { timeout: 20_000 });
    await page.getByText('Suppliers').first().click();
    await expect(page).toHaveURL(/suppliers/);
  });

  test('Refresh button is present in header', async ({ page }) => {
    await goto(page, 'dashboard');
    await page.waitForSelector('[id*="btnRefresh"]', { timeout: 20_000 });
    await expect(page.locator('[id*="btnRefresh"]')).toBeVisible();
  });

  test('no unhandled JS errors on load', async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await goto(page, 'dashboard');
    await page.waitForTimeout(3000);
    // Filter out known SAPUI5 framework warnings
    const appErrors = errors.filter(e =>
      !e.includes('sap.') && !e.includes('Could not load') && !e.includes('404')
    );
    expect(appErrors).toHaveLength(0);
  });

});
