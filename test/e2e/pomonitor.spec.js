'use strict';
/**
 * E2E: PO Monitor — table loads, tabs filter, sort toggling, search, pagination.
 * API calls are mocked — no S/4HANA connection needed.
 */
const { test, expect } = require('@playwright/test');
const { goto } = require('./helpers');

async function loadPOMonitor(page) {
  await goto(page, 'pomonitor');
  await page.waitForSelector('#sl-pomonitor', { timeout: 20_000 });
  // Wait until the table or empty state renders
  await page.waitForSelector('#sl-po-table-wrap table, #sl-po-table-wrap .sl-empty', { timeout: 15_000 });
}

test.describe('PO Monitor', () => {

  test('renders the PO Monitor page title', async ({ page }) => {
    await loadPOMonitor(page);
    await expect(page.locator('#sl-pomonitor .sl-page-title')).toContainText('PO Monitor');
  });

  test('shows mock PO 4500000001 in the table', async ({ page }) => {
    await loadPOMonitor(page);
    await expect(page.locator('#sl-po-table-wrap')).toContainText('4500000001');
  });

  test('shows supplier name Acme Corp GmbH', async ({ page }) => {
    await loadPOMonitor(page);
    await expect(page.locator('#sl-po-table-wrap')).toContainText('Acme Corp GmbH');
  });

  test('tab buttons are rendered', async ({ page }) => {
    await loadPOMonitor(page);
    const tabs = page.locator('[data-tab]');
    expect(await tabs.count()).toBeGreaterThanOrEqual(4);
  });

  test('"All POs" tab is active by default', async ({ page }) => {
    await loadPOMonitor(page);
    const allTab = page.locator('[data-tab="all"]');
    await expect(allTab).toHaveClass(/active/);
  });

  test('clicking "Pending Release" tab filters to 1 row', async ({ page }) => {
    await loadPOMonitor(page);
    await page.locator('[data-tab="pendingRelease"]').click();
    // Mock has 1 row with ReleaseIsNotCompleted=true
    const rows = page.locator('#sl-po-table-wrap tbody tr');
    await expect(rows).toHaveCount(1, { timeout: 5_000 });
  });

  test('clicking "Overdue" tab filters to 1 row', async ({ page }) => {
    await loadPOMonitor(page);
    await page.locator('[data-tab="overdue"]').click();
    const rows = page.locator('#sl-po-table-wrap tbody tr');
    await expect(rows).toHaveCount(1, { timeout: 5_000 });
  });

  test('search by PO number filters results', async ({ page }) => {
    await loadPOMonitor(page);
    const search = page.locator('#sl-po-search');
    await search.fill('4500000001');
    const rows = page.locator('#sl-po-table-wrap tbody tr');
    await expect(rows).toHaveCount(1, { timeout: 5_000 });
  });

  test('search by supplier name filters results', async ({ page }) => {
    await loadPOMonitor(page);
    await page.locator('#sl-po-search').fill('acme');
    const rows = page.locator('#sl-po-table-wrap tbody tr');
    await expect(rows).toHaveCount(1, { timeout: 5_000 });
  });

  test('clearing search restores all rows', async ({ page }) => {
    await loadPOMonitor(page);
    const search = page.locator('#sl-po-search');
    await search.fill('acme');
    await search.fill('');
    const rows = page.locator('#sl-po-table-wrap tbody tr');
    await expect(rows).toHaveCount(2, { timeout: 5_000 });
  });

  test('table headers are sortable (have sort class)', async ({ page }) => {
    await loadPOMonitor(page);
    const sortable = page.locator('#sl-po-table-wrap th.sl-sortable');
    expect(await sortable.count()).toBeGreaterThan(0);
  });

  test('clicking a column header toggles sort direction', async ({ page }) => {
    await loadPOMonitor(page);
    const dateTh = page.locator('#sl-po-table-wrap th.sl-sortable').first();
    await dateTh.click();
    const arrow = await dateTh.textContent();
    await dateTh.click();
    const arrow2 = await dateTh.textContent();
    // Arrow direction should have changed
    expect(arrow).not.toBe(arrow2);
  });

  test('Export CSV button is present', async ({ page }) => {
    await loadPOMonitor(page);
    await expect(page.locator('button:has-text("Export CSV"), button:has-text("⬇")')).toBeVisible();
  });

  test('audit card for PO Monitor is visible', async ({ page }) => {
    await loadPOMonitor(page);
    await expect(page.locator('#sl-pomonitor .sl-audit-card')).toBeVisible();
  });

  test('status badges are rendered in the table', async ({ page }) => {
    await loadPOMonitor(page);
    const badges = page.locator('#sl-po-table-wrap .sl-badge');
    expect(await badges.count()).toBeGreaterThan(0);
  });

});
