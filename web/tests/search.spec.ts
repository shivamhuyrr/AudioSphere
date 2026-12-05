import { test, expect } from '@playwright/test';

/**
 * SEARCH TESTS
 * Verifies the search input, live filtering, empty-state, and category grid.
 */
test.describe('Search', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/search');
  });

  test('Search input is auto-focused and visible', async ({ page }) => {
    const input = page.locator('#search-input');
    await expect(input).toBeVisible();
    await expect(input).toBeFocused();
  });

  test('Browse all categories grid renders 12 items', async ({ page }) => {
    // Before typing, the browse categories should be visible
    const categories = page.locator('[aria-label^="Browse "]');
    await expect(categories).toHaveCount(12);
  });

  test('Typing a query shows results', async ({ page }) => {
    const input = page.locator('#search-input');
    await input.click();
    await input.type('midnight');
    await page.waitForTimeout(400);

    // Should show some results
    await expect(page.getByRole('heading', { name: /Results for/i })).toBeVisible({ timeout: 5000 });
  });

  test('Searching for an artist returns tracks', async ({ page }) => {
    const input = page.locator('#search-input');
    await input.click();
    await input.type('Neon');
    await page.waitForTimeout(400);

    await expect(page.getByRole('heading', { name: /Results for/i })).toBeVisible({ timeout: 5000 });
    // At least one track card should appear
    const cards = page.locator('[aria-label^="Play "]');
    expect(await cards.count()).toBeGreaterThan(0);
  });

  test('Searching for a genre returns results', async ({ page }) => {
    const input = page.locator('#search-input');
    await input.click();
    await input.type('Electronic');
    await page.waitForTimeout(400);

    await expect(page.getByRole('heading', { name: /Results for/i })).toBeVisible({ timeout: 5000 });
    const cards = page.locator('[aria-label^="Play "]');
    expect(await cards.count()).toBeGreaterThan(0);
  });

  test('Non-matching query shows no results message', async ({ page }) => {
    const input = page.locator('#search-input');
    await input.click();
    await input.type('zzzzzzxxxxxxxxxnonexistent99999');
    await page.waitForTimeout(400);

    await expect(page.getByRole('heading', { name: /No results found for/i })).toBeVisible({ timeout: 5000 });
  });

  test('Clearing search query restores category grid', async ({ page }) => {
    const input = page.locator('#search-input');

    // Use keyboard typing to trigger React onChange properly
    await input.click();
    await input.type('rock');
    await page.waitForTimeout(500);

    // Results heading or browse should appear
    const resultsHeading = page.getByRole('heading', { name: /Results for|No results/i }).first();
    const browseText = page.getByText('Browse all genres');
    await expect(resultsHeading.or(browseText)).toBeVisible({ timeout: 5000 });

    // Clear with triple-click and delete
    await input.click({ clickCount: 3 });
    await page.keyboard.press('Backspace');
    await page.waitForTimeout(500);
    await expect(page.getByText('Browse all genres')).toBeVisible({ timeout: 5000 });
  });

  test('Search result track card can be played', async ({ page }) => {
    const input = page.locator('#search-input');
    await input.fill('midnight');
    await page.waitForTimeout(300);

    const firstPlayBtn = page.locator('[aria-label^="Play "]').first();
    await expect(firstPlayBtn).toBeVisible();
    await firstPlayBtn.click();
    await page.waitForTimeout(1000);

    // Player bar should no longer show "No active track"
    const footer = page.locator('footer');
    await expect(footer.getByText('No active track')).not.toBeVisible({ timeout: 5000 });
  });

});
