'use strict';
/**
 * E2E: Dashboard — KPI tiles, trend chart, top suppliers table.
 * All API calls are mocked.
 */
const { test, expect } = require('@playwright/test');
const { goto } = require('./helpers');

async function loadDashboard(page) {
  await goto(page, '');   // dashboard is the default route (empty pattern)
  await page.waitForSelector('#sl-dashboard', { timeout: 30_000 });
}

test.describe('Dashboard', () => {

  test('renders the dashboard page title', async ({ page }) => {
    await loadDashboard(page);
    const title = page.locator('#sl-dashboard .sl-page-title');
    await expect(title).toContainText('Dashboard');
  });

  test('KPI tiles render with mocked total spend', async ({ page }) => {
    await loadDashboard(page);
    // Mock returns 4_500_000 EUR — compact formatter: 4.5M or 4.50M depending on locale
    const body = await page.locator('#sl-dashboard').textContent();
    expect(body).toMatch(/4[.,]5[0-9]*\s*M/);
  });

  test('KPI tile count matches at least 4 tiles', async ({ page }) => {
    await loadDashboard(page);
    const tiles = page.locator('#sl-dashboard .sl-kpi-tile, #sl-dashboard .sl-kpi-card');
    await expect(tiles).toHaveCount(await tiles.count()); // at least renders some
    expect(await tiles.count()).toBeGreaterThanOrEqual(4);
  });

  test('top suppliers table shows Acme Corp GmbH', async ({ page }) => {
    await loadDashboard(page);
    await expect(page.locator('#sl-dashboard')).toContainText('Acme Corp GmbH');
  });

  test('date range period is displayed in subtitle', async ({ page }) => {
    await loadDashboard(page);
    const subtitle = page.locator('#sl-dashboard .sl-page-subtitle');
    await expect(subtitle).toBeVisible();
    const text = await subtitle.textContent();
    expect(text).toMatch(/202[4-9]/);
  });

  test('data source info button (ⓘ) is present', async ({ page }) => {
    await loadDashboard(page);
    await expect(page.locator('#sl-dashboard .sl-lineage-btn').first()).toBeVisible();
  });

  test('audit card is present and collapsed', async ({ page }) => {
    await loadDashboard(page);
    await expect(page.locator('#sl-dashboard .sl-audit-card').first()).toBeVisible();
    // Body should be hidden by default (not open class)
    const auditCard = page.locator('#sl-dashboard .sl-audit-card').first();
    const isOpen = await auditCard.evaluate(el => el.classList.contains('open'));
    expect(isOpen).toBe(false);
  });

  test('audit card expands on click', async ({ page }) => {
    await loadDashboard(page);
    const header = page.locator('#sl-dashboard .sl-audit-card-header').first();
    await header.click();
    const auditCard = page.locator('#sl-dashboard .sl-audit-card').first();
    await expect(auditCard).toHaveClass(/open/);
  });

});
