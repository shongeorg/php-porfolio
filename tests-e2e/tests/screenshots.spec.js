import { test, expect } from '@playwright/test';

test.describe.configure({ timeout: 45000 });

test('screenshots: desktop 1920x1080', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(await page.screenshot({ fullPage: true })).toBeTruthy();
});

test('screenshots: tablet 768x1024', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(await page.screenshot({ fullPage: true })).toBeTruthy();
});

test('screenshots: mobile 375x667', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(await page.screenshot({ fullPage: true })).toBeTruthy();
});

test('screenshots: hero section', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  const hero = page.locator('.hero').first();
  await hero.waitFor({ state: 'visible', timeout: 5000 });
  expect(await hero.screenshot()).toBeTruthy();
});

test('screenshots: admin login', async ({ page }) => {
  await page.goto('/admin/login');
  await page.waitForLoadState('networkidle');
  expect(await page.screenshot({ fullPage: true })).toBeTruthy();
});
