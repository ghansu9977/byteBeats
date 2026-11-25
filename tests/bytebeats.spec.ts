import { test, expect } from '@playwright/test';

test.describe('ByteBeats Music App Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Open homepage
    await page.goto('/');
  });

  test('Page loads successfully and displays branding/nav', async ({ page }) => {
    // Check if the page loaded
    await expect(page).toHaveTitle(/ByteBeats/i);

    // Check main navigation items in Sidebar
    await expect(page.getByText('Home').first()).toBeVisible();
    await expect(page.getByText('Discover').first()).toBeVisible();
    await expect(page.getByText('Trending').first()).toBeVisible();
  });

  test('Sidebar navigation works across views', async ({ page }) => {
    // Click on Discover
    await page.getByText('Discover').first().click();
    // Wait a brief moment or check URL/content
    await page.waitForTimeout(500);

    // Click on Trending
    await page.getByText('Trending').first().click();
    await page.waitForTimeout(500);

    // Click back to Home
    await page.getByText('Home').first().click();
  });

  test('No critical console errors on load', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    await page.goto('/');
    await page.waitForTimeout(1000);

    // Filter out common benign external resource or iframe errors if any
    const criticalErrors = consoleErrors.filter(
      (err) => !err.includes('favicon') && !err.includes('youtube')
    );
    expect(criticalErrors).toHaveLength(0);
  });

  test('Focus & Sleep Hub opens and switches tabs properly', async ({ page }) => {
    // Click Focus & Sleep button in header
    const focusBtn = page.getByText('Focus & Sleep').first();
    await expect(focusBtn).toBeVisible();
    await focusBtn.click();

    // Verify modal appears
    await expect(page.getByText('Focus & Sleep Hub')).toBeVisible();
    await expect(page.getByText('Pomodoro Focus')).toBeVisible();

    // Switch to Sleep Timer tab
    await page.getByRole('button', { name: 'Sleep Timer' }).click();
    await expect(page.getByText('Sleep Without Worry')).toBeVisible();

    // Switch to Soundscapes tab
    await page.getByRole('button', { name: 'Soundscapes' }).click();
    await expect(page.getByText('Master Soundscape')).toBeVisible();

    // Close modal
    await page.getByLabel('Close Modal').click();
    await expect(page.getByText('Focus & Sleep Hub')).not.toBeVisible();
  });
});
