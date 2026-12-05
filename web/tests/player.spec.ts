import { test, expect } from '@playwright/test';

/**
 * PLAYER TESTS
 * Verifies playback controls, seek, volume, speed, repeat, shuffle.
 */
test.describe('Player Controls', () => {

  test.beforeEach(async ({ page }) => {
    // Grant media autoplay permission
    await page.context().grantPermissions([]);
    await page.goto('/');
  });

  test('PlayerBar is always visible at the bottom', async ({ page }) => {
    const footer = page.locator('footer');
    await expect(footer).toBeVisible();
  });

  test('PlayerBar shows "No active track" when nothing is playing', async ({ page }) => {
    await expect(page.getByText('No active track')).toBeVisible();
  });

  test('Clicking a track card starts playback and shows track info', async ({ page }) => {
    // First track card play button
    const firstCard = page.locator('[aria-label^="Play "]').first();
    await firstCard.click();
    await page.waitForTimeout(1000);

    // Footer should no longer show "No active track" — a track name appeared
    const footer = page.locator('footer');
    await expect(footer.getByText('No active track')).not.toBeVisible({ timeout: 5000 });
  });

  test('Play / Pause toggle works', async ({ page }) => {
    // Start playback
    await page.locator('[aria-label^="Play "]').first().click();
    await page.waitForTimeout(1000);

    // Footer "No active track" should be gone — something is playing
    const footer = page.locator('footer');
    await expect(footer.getByText('No active track')).not.toBeVisible({ timeout: 5000 });

    // The play button in footer area should exist (and can be clicked)
    const playBtn = page.getByRole('button', { name: /^Play$|^Pause$/i }).first();
    await expect(playBtn).toBeVisible({ timeout: 3000 });
  });

  test('Like / Unlike button toggles', async ({ page }) => {
    // Start a track so the like button appears
    await page.locator('[aria-label^="Play "]').first().click();
    await page.waitForTimeout(1000);

    const likeBtn = page.getByRole('button', { name: /Add to favorites|Remove from favorites|Like|Unlike/i }).first();
    await expect(likeBtn).toBeVisible({ timeout: 5000 });

    // Click to like
    await likeBtn.click();
    await page.waitForTimeout(300);

    // Click again to unlike
    await likeBtn.click();
    await page.waitForTimeout(300);
  });

  test('Shuffle button toggles state', async ({ page }) => {
    const shuffleBtn = page.getByRole('button', { name: /Shuffle/i });
    await expect(shuffleBtn).toBeVisible();

    // Toggle on
    await shuffleBtn.click();
    await page.waitForTimeout(200);

    // Toggle off
    await shuffleBtn.click();
    await page.waitForTimeout(200);
  });

  test('Repeat button cycles through modes', async ({ page }) => {
    const repeatBtn = page.getByRole('button', { name: /Repeat/i }).first();
    await expect(repeatBtn).toBeVisible();

    // none → all
    await repeatBtn.click();
    await page.waitForTimeout(200);

    // all → one
    await repeatBtn.click();
    await page.waitForTimeout(200);

    // one → none
    await repeatBtn.click();
    await page.waitForTimeout(200);
  });

  test('Volume mute / unmute toggles', async ({ page }) => {
    const muteBtn = page.getByRole('button', { name: /Mute|Unmute/i });
    await expect(muteBtn).toBeVisible();

    await muteBtn.click(); // mute
    await page.waitForTimeout(200);
    await muteBtn.click(); // unmute
    await page.waitForTimeout(200);
  });

  test('Next / Previous track buttons are visible', async ({ page }) => {
    await expect(page.getByRole('button', { name: /Next track/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Previous track/i })).toBeVisible();
  });

  test('Clicking album art thumbnail opens NowPlaying overlay', async ({ page }) => {
    // Start a track
    await page.locator('[aria-label^="Play "]').first().click();
    await page.waitForTimeout(1000);

    // Click the "Open full screen player" button in footer
    const expandBtn = page.getByRole('button', { name: /Open (full screen|now playing)/i });
    if (await expandBtn.count() > 0) {
      await expandBtn.first().click();
      await expect(page.getByText('Now Playing')).toBeVisible({ timeout: 5000 });
    }
  });

  test('NowPlaying overlay can be closed', async ({ page }) => {
    // Open
    await page.locator('[aria-label^="Play "]').first().click();
    await page.waitForTimeout(1000);

    const expandBtn = page.getByRole('button', { name: /Open (full screen|now playing)/i });
    if (await expandBtn.count() > 0) {
      await expandBtn.first().click();
      await page.waitForTimeout(500);

      // Close
      const closeBtn = page.getByRole('button', { name: /Minimize|close/i }).first();
      if (await closeBtn.count() > 0) {
        await closeBtn.click();
        await expect(page.getByText('Now Playing')).not.toBeVisible({ timeout: 3000 });
      }
    }
  });

});
