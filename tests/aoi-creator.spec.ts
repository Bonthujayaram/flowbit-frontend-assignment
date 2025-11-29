import { test, expect } from '@playwright/test';

test.describe('AOI Creator Application', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:8080');
  });

  test('should load the application successfully', async ({ page }) => {
    // Check if the main heading is visible
    await expect(page.locator('h1')).toContainText('Define Area of Interest');
    
    // Verify page title
    await expect(page).toHaveTitle(/AOI Creator/);
  });

  test('should render map component and controls', async ({ page }) => {
    // Wait for map container to be visible
    const mapContainer = page.locator('.leaflet-container');
    await expect(mapContainer).toBeVisible({ timeout: 10000 });

    // Check if zoom controls are present
    const zoomControls = page.locator('.leaflet-control-zoom');
    await expect(zoomControls).toBeVisible();

    // Verify drawing controls exist
    const drawControls = page.locator('.leaflet-draw');
    await expect(drawControls).toBeVisible();
  });

  test('should have functional search bar', async ({ page }) => {
    // Locate search input
    const searchInput = page.locator('input[placeholder*="Search"]');
    await expect(searchInput).toBeVisible();

    // Type in search query
    await searchInput.fill('Dortmund');
    await searchInput.press('Enter');

    // Wait a moment for search to process
    await page.waitForTimeout(1000);

    // Check for toast notification (success or error)
    // Note: This assumes sonner toast is rendered
    const toast = page.locator('[data-sonner-toast]');
    await expect(toast).toBeVisible({ timeout: 5000 });
  });

  test('should display sidebar with navigation icons', async ({ page }) => {
    // Check if sidebar is visible
    const sidebar = page.locator('aside');
    await expect(sidebar).toBeVisible();

    // Verify navigation buttons exist
    const navButtons = page.locator('aside button');
    await expect(navButtons).toHaveCount(4); // home, layers, user, settings

    // Click on layers icon
    const layersButton = navButtons.nth(1);
    await layersButton.click();

    // Verify button has active state (aria or class change)
    await expect(layersButton).toHaveClass(/bg-sidebar-accent/);
  });

  test('should show upload section for shape files', async ({ page }) => {
    // Check for upload section text
    await expect(page.locator('text="Uploading a shape file"')).toBeVisible();

    // Verify file input exists (hidden)
    const fileInput = page.locator('input[type="file"]');
    await expect(fileInput).toBeHidden();

    // Click the upload label to trigger file dialog
    const uploadLabel = page.locator('label[for="shape-upload"]');
    await expect(uploadLabel).toBeVisible();
  });
});

test.describe('Drawing Tools Interaction', () => {
  test('should have polygon drawing tool', async ({ page }) => {
    await page.goto('http://localhost:8080');
    
    // Wait for map to load
    await page.waitForSelector('.leaflet-container', { timeout: 10000 });

    // Look for polygon drawing button in draw controls
    const drawPolygon = page.locator('.leaflet-draw-draw-polygon');
    await expect(drawPolygon).toBeVisible();

    // Click to activate drawing mode
    await drawPolygon.click();

    // Verify drawing is active (tooltip or cursor change)
    // Note: This is a basic check; full drawing requires map clicks
    await expect(page.locator('.leaflet-draw-tooltip')).toBeVisible();
  });

  test('should have rectangle drawing tool', async ({ page }) => {
    await page.goto('http://localhost:8080');
    
    await page.waitForSelector('.leaflet-container', { timeout: 10000 });

    const drawRectangle = page.locator('.leaflet-draw-draw-rectangle');
    await expect(drawRectangle).toBeVisible();

    await drawRectangle.click();
    await expect(page.locator('.leaflet-draw-tooltip')).toBeVisible();
  });
});

test.describe('Responsive Design', () => {
  test('should be responsive on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 }); // iPhone SE
    await page.goto('http://localhost:8080');

    // Check if main elements are still visible
    const heading = page.locator('h1');
    await expect(heading).toBeVisible();

    // Note: In a production app, we'd verify mobile-specific layout changes
    // For now, just ensure the page doesn't break
  });
});
