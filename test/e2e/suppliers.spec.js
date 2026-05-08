'use strict';
/**
 * E2E: Suppliers — list renders, supplier detail loads from cache (not live passthrough).
 */
const { test, expect } = require('@playwright/test');
const { goto } = require('./helpers');

async function loadSuppliers(page) {
  await goto(page, 'suppliers');
  await page.waitForSelector('#sl-suppliers', { timeout: 20_000 });
  await page.waitForSelector('#sl-sup-list, #sl-suppliers .sl-empty', { timeout: 15_000 });
}

test.describe('Suppliers', () => {

  test('renders the Suppliers page title', async ({ page }) => {
    await loadSuppliers(page);
    await expect(page.locator('#sl-suppliers .sl-page-title')).toContainText('Supplier');
  });

  test('supplier list shows Acme Corp GmbH from mocked TopSuppliers', async ({ page }) => {
    await loadSuppliers(page);
    await expect(page.locator('#sl-sup-list')).toContainText('Acme Corp GmbH');
  });

  test('supplier list shows Beta Solutions AG', async ({ page }) => {
    await loadSuppliers(page);
    await expect(page.locator('#sl-sup-list')).toContainText('Beta Solutions AG');
  });

  test('clicking a supplier loads the detail panel', async ({ page }) => {
    await loadSuppliers(page);
    // Click first supplier in list
    await page.locator('#sl-sup-list .sl-sup-item, #sl-sup-list li, #sl-sup-list [data-supplier]').first().click();
    await page.waitForSelector('#sl-sup-detail .sl-supplier-infoboard, #sl-sup-detail .sl-kpi-tile', { timeout: 10_000 });
    await expect(page.locator('#sl-sup-detail')).toBeVisible();
  });

  test('supplier detail shows recent purchase orders table', async ({ page }) => {
    await loadSuppliers(page);
    await page.locator('#sl-sup-list .sl-sup-item, #sl-sup-list li, #sl-sup-list [data-supplier]').first().click();
    await page.waitForSelector('#sl-sup-detail', { timeout: 10_000 });
    await expect(page.locator('#sl-sup-detail')).toContainText('Recent Purchase Orders');
  });

  test('supplier detail PO table shows PO number from cached data', async ({ page }) => {
    await loadSuppliers(page);
    await page.locator('#sl-sup-list .sl-sup-item, #sl-sup-list li, #sl-sup-list [data-supplier]').first().click();
    // PO 4500000001 should appear in the recent PO table (from poMonitorRows mock)
    await page.waitForSelector('#sl-sup-detail .sl-table', { timeout: 10_000 });
    await expect(page.locator('#sl-sup-detail .sl-table')).toContainText('4500000001');
  });

  test('supplier detail uses poMonitor lineage info button', async ({ page }) => {
    await loadSuppliers(page);
    await page.locator('#sl-sup-list .sl-sup-item, #sl-sup-list li, #sl-sup-list [data-supplier]').first().click();
    await page.waitForSelector('#sl-sup-detail', { timeout: 10_000 });
    // The recent POs card should use the poMonitor lineage key
    const html = await page.locator('#sl-sup-detail').innerHTML();
    expect(html).toContain("'poMonitor'");
  });

  test('spend metric tiles are visible in supplier detail', async ({ page }) => {
    await loadSuppliers(page);
    await page.locator('#sl-sup-list .sl-sup-item, #sl-sup-list li, #sl-sup-list [data-supplier]').first().click();
    await page.waitForSelector('#sl-sup-detail .sl-kpi-tile', { timeout: 10_000 });
    const tiles = page.locator('#sl-sup-detail .sl-kpi-tile');
    expect(await tiles.count()).toBeGreaterThan(0);
  });

});
