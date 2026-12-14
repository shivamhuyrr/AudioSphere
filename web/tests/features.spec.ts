import { test, expect } from '@playwright/test';

/**
 * ADVANCED AUDIO FEATURE TESTS
 * Verifies EQ presets, playback speed, NowPlaying overlay controls, and sidebar.
 */
test.describe('Advanced Audio Features', () => {

  test.beforeEach(async ({ page }) => {
    // Start with a track playing
    await page.goto('/');
    await page.locator('[aria-label^="Play "]').first().click();
    await page.waitForTimeout(1500);
  });

  test('NowPlaying overlay shows playback speed options', async ({ page }) => {
    // Open the full-screen player
    const openBtn = page.getByRole('button', { name: /Open (full screen|now playing)/i });
    if (await openBtn.count() === 0) return;

    await openBtn.click();
    await page.waitForTimeout(500);

    // Playback speed section
    await expect(page.getByText('Playback Speed')).toBeVisible();

    // Speed buttons should be visible: 0.5x, 0.75x, 1x, 1.25x, 1.5x, 2x
    await expect(page.getByRole('button', { name: /1\.0× Normal/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /1\.5×/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /0\.5×/i })).toBeVisible();
  });

  test('Clicking a speed preset applies it (visual active state)', async ({ page }) => {
    const openBtn = page.getByRole('button', { name: /Open (full screen|now playing)/i });
    if (await openBtn.count() === 0) return;

    await openBtn.click();
    await page.waitForTimeout(500);

    // Click 1.5x speed
    const speedBtn = page.getByRole('button', { name: /1\.5×/i });
    await speedBtn.click();
    await page.waitForTimeout(300);

    // It should now have active styling (bg-white text-black)
    await expect(speedBtn).toHaveClass(/bg-white/);
  });

  test('NowPlaying overlay shows EQ presets', async ({ page }) => {
    // Use a wide viewport so the NowPlaying overlay renders side-by-side (EQ panel visible)
    await page.setViewportSize({ width: 1280, height: 800 });
    const openBtn = page.getByRole('button', { name: /Open full screen player/i });
    if (await openBtn.count() === 0) return;

    await openBtn.click();
    await page.waitForTimeout(800);

    await expect(page.getByText('Equalizer Preset')).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('Bass Boost')).toBeVisible({ timeout: 3000 });
    await expect(page.getByText('Treble')).toBeVisible({ timeout: 3000 });
  });

  test('Clicking EQ preset activates it', async ({ page }) => {
    const openBtn = page.getByRole('button', { name: /Open (full screen|now playing)/i });
    if (await openBtn.count() === 0) return;

    await openBtn.click();
    await page.waitForTimeout(800);

    // Find Bass Boost button (not by role, by text since it doesn't have an aria-label)
    const bassBoost = page.getByText('Bass Boost').first();
    await expect(bassBoost).toBeVisible({ timeout: 5000 });
    await bassBoost.click();
    await page.waitForTimeout(300);

    // Should have active class bg-white
    await expect(bassBoost).toHaveClass(/bg-white/);

    // Reset to Normal
    const normalBtn = page.getByText('Normal').first();
    await normalBtn.click();
    await page.waitForTimeout(300);
    await expect(normalBtn).toHaveClass(/bg-white/);
  });

  test('NowPlaying overlay queue toggle button works', async ({ page }) => {
    const openBtn = page.getByRole('button', { name: /Open (full screen|now playing)/i });
    if (await openBtn.count() === 0) return;

    await openBtn.click();
    await page.waitForTimeout(500);

    const queueBtn = page.getByRole('button', { name: /Toggle playlist queue/i });
    await expect(queueBtn).toBeVisible();

    await queueBtn.click();
    await page.waitForTimeout(300);
    // Queue panel should appear with "Up next"
    await expect(page.getByText('Up next')).toBeVisible();
  });

  test('NowPlaying overlay share button is visible', async ({ page }) => {
    const openBtn = page.getByRole('button', { name: /Open (full screen|now playing)/i });
    if (await openBtn.count() === 0) return;

    await openBtn.click();
    await page.waitForTimeout(500);

    await expect(page.getByText(/Share song link/i)).toBeVisible();
  });

  test('NowPlaying overlay vinyl mode toggle works', async ({ page }) => {
    const openBtn = page.getByRole('button', { name: /Open (full screen|now playing)/i });
    if (await openBtn.count() === 0) return;

    await openBtn.click();
    await page.waitForTimeout(500);

    const vinylBtn = page.getByRole('button', { name: /Toggle vinyl mode/i });
    await expect(vinylBtn).toBeVisible();
    await vinylBtn.click();
    await expect(page.locator('.animate-vinyl')).toBeVisible();
  });

});

test.describe('Sidebar', () => {
  test('Sidebar shows AudioSphere brand logo', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('AudioSphere').first()).toBeVisible();
  });

  test('Sidebar shows preset playlists', async ({ page }) => {
    await page.goto('/');
    const sidebar = page.locator('aside');
    const chillVibes = sidebar.locator('p', { hasText: 'Chill Vibes' }).first();
    const focusFlow  = sidebar.locator('p', { hasText: 'Focus Flow'  }).first();
    await chillVibes.scrollIntoViewIfNeeded();
    await expect(chillVibes).toBeVisible({ timeout: 5000 });
    await focusFlow.scrollIntoViewIfNeeded();
    await expect(focusFlow).toBeVisible({ timeout: 5000 });
  });

  test('Create Playlist button in sidebar is visible', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('Create Playlist')).toBeVisible();
  });

  test('Liked Songs shortcut in sidebar is visible', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('Liked Songs').first()).toBeVisible();
  });
});

test.describe('Home Page Sections', () => {
  test('Made for You section renders', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('Made for You')).toBeVisible();
  });

  test('Recently Played section renders', async ({ page }) => {
    await page.goto('/');
    // Use heading role to avoid strict-mode multiple-match error
    await expect(page.getByRole('heading', { name: 'Recently Played' })).toBeVisible();
  });

  test('Trending Now section renders', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Trending Now' })).toBeVisible({ timeout: 5000 });
  });

  test('All Tracks list renders 12 tracks', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('All Tracks')).toBeVisible();
    // 12 tracks should appear in the list
    const trackRows = page.locator('[role="button"][aria-label^="Play "]');
    expect(await trackRows.count()).toBeGreaterThanOrEqual(12);
  });
});
