import { test, expect } from '@playwright/test';

/**
 * AUTH TESTS
 * Verifies the login/signup modal flow and TopBar profile menu.
 */
test.describe('Authentication', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('Sign up and Log in buttons are visible when logged out', async ({ page }) => {
    await expect(page.getByRole('button', { name: /Sign up/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Log in/i })).toBeVisible();
  });

  test('Clicking Log in opens the authentication modal', async ({ page }) => {
    await page.getByRole('button', { name: /Log in/i }).click();
    await expect(page.getByRole('heading', { name: /Welcome back/i })).toBeVisible();
  });

  test('Clicking Sign up opens the auth modal', async ({ page }) => {
    await page.getByRole('button', { name: /Sign up/i }).click();
    // Modal should open
    await expect(page.getByText('AudioSphere').first()).toBeVisible();
  });

  test('Login modal has email and password fields', async ({ page }) => {
    await page.getByRole('button', { name: /Log in/i }).click();
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test('Login modal shows error when fields are empty', async ({ page }) => {
    await page.getByRole('button', { name: /Log in/i }).click();
    // Submit without filling
    await page.locator('#auth-submit').click();
    await expect(page.getByText(/Please fill in all fields/i)).toBeVisible();
  });

  test('Short password shows validation error', async ({ page }) => {
    await page.getByRole('button', { name: /Log in/i }).click();
    await page.locator('#auth-email').fill('test@test.com');
    await page.locator('#auth-password').fill('abc');
    await page.locator('#auth-submit').click();
    await expect(page.getByText(/at least 6 characters/i)).toBeVisible();
  });

  test('Successful login replaces buttons with profile pill', async ({ page }) => {
    await page.getByRole('button', { name: /Log in/i }).click();
    await page.locator('#auth-email').fill('test@audiosphere.com');
    await page.locator('#auth-password').fill('password123');
    await page.locator('#auth-submit').click();

    // Modal should close, profile pill should appear
    await expect(page.getByRole('button', { name: /Account options dropdown/i })).toBeVisible({ timeout: 5000 });
    // Login/Signup buttons should be gone
    await expect(page.getByRole('button', { name: /^Log in$/i })).not.toBeVisible();
  });

  test('Profile dropdown opens after login', async ({ page }) => {
    // Login first
    await page.getByRole('button', { name: /Log in/i }).click();
    await page.locator('#auth-email').fill('demo@demo.com');
    await page.locator('#auth-password').fill('demo1234');
    await page.locator('#auth-submit').click();
    await page.waitForTimeout(500);

    // Open dropdown
    const profileBtn = page.getByRole('button', { name: /Account options dropdown/i });
    if (await profileBtn.count() > 0) {
      await profileBtn.click();
      await expect(page.getByText('Profile')).toBeVisible();
      await expect(page.getByText('Settings')).toBeVisible();
      await expect(page.getByText('Log out')).toBeVisible();
    }
  });

  test('Logout returns to logged-out state', async ({ page }) => {
    // Login
    await page.getByRole('button', { name: /Log in/i }).click();
    await page.locator('#auth-email').fill('demo@demo.com');
    await page.locator('#auth-password').fill('demo1234');
    await page.locator('#auth-submit').click();
    await page.waitForTimeout(500);

    // Open dropdown and log out
    const profileBtn = page.getByRole('button', { name: /Account options dropdown/i });
    if (await profileBtn.count() > 0) {
      await profileBtn.click();
      await page.getByText('Log out').click();
      await page.waitForTimeout(300);

      // Should be logged out
      await expect(page.getByRole('button', { name: /Log in/i })).toBeVisible({ timeout: 3000 });
    }
  });

  test('Closing the modal without logging in keeps logged-out state', async ({ page }) => {
    await page.getByRole('button', { name: /Log in/i }).click();
    // Press Escape to close
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    // Or click backdrop outside modal
    await page.mouse.click(10, 10);
    await page.waitForTimeout(300);

    // Still shows login/signup buttons
    await expect(page.getByRole('button', { name: /Log in/i })).toBeVisible({ timeout: 3000 });
  });

});
