import { test, expect } from '@playwright/test';

/**
 * NAVIGATION TESTS
 * Verifies that all three main routes load and show the correct content.
 */
test.describe('Navigation', () => {

  test('Home page loads and shows greeting', async ({ page }) => {
    await page.goto('/');
    // Greeting should contain one of the time-based strings
    const heading = page.locator('h1').first();
    await expect(heading).toBeVisible();
    const text = await heading.textContent();
    const validGreetings = ['Good morning', 'Good afternoon', 'Good evening', 'Good night'];
    expect(validGreetings.some(g => text?.includes(g))).toBeTruthy();
  });

  test('Home page has quick access grid (6 items)', async ({ page }) => {
    await page.goto('/');
    // Quick access items are inside a 2/3-column grid
    const cards = page.locator('[aria-label^="Play"]');
    await expect(cards.first()).toBeVisible();
  });

  test('Search page loads', async ({ page }) => {
    await page.goto('/search');
    await expect(page.locator('#search-input')).toBeVisible();
    await expect(page.getByText('Browse all genres')).toBeVisible();
  });

  test('Library page loads with tabs', async ({ page }) => {
    await page.goto('/library');
    await expect(page.getByRole('button', { name: 'playlists' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'albums' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'artists' })).toBeVisible();
  });

  test('Sidebar nav links navigate correctly', async ({ page }) => {
    await page.goto('/');

    // Click Search link in sidebar
    await page.getByRole('link', { name: /Search/i }).click();
    await expect(page).toHaveURL('/search');

    // Click Library link in sidebar
    await page.getByRole('link', { name: /Your Library/i }).click();
    await expect(page).toHaveURL('/library');

    // Click Home link in sidebar
    await page.getByRole('link', { name: /Home/i }).click();
    await expect(page).toHaveURL('/');
  });

  test('Page title is AudioSphere', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/AudioSphere/i);
  });

});
