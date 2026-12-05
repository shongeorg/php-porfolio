import { test, expect } from '@playwright/test';

test.describe.configure({ timeout: 15000 });

test('seo: title tag', async ({ page }) => {
  await page.goto('/');
  expect((await page.title()).trim()).toBeTruthy();
});

test('seo: meta description', async ({ page }) => {
  await page.goto('/');
  expect(await page.evaluate(() => document.querySelector('meta[name="description"]')?.getAttribute('content'))).toBeTruthy();
});

test('seo: meta viewport', async ({ page }) => {
  await page.goto('/');
  expect(await page.evaluate(() => document.querySelector('meta[name="viewport"]')?.getAttribute('content'))).toBeTruthy();
});

test('seo: open graph tags', async ({ page }) => {
  await page.goto('/');
  expect(await page.evaluate(() => document.querySelector('meta[property="og:title"]')?.getAttribute('content'))).toBeTruthy();
  expect(await page.evaluate(() => document.querySelector('meta[property="og:type"]')?.getAttribute('content'))).toBeTruthy();
});

test('seo: canonical URL', async ({ page }) => {
  await page.goto('/');
  expect(await page.evaluate(() => document.querySelector('link[rel="canonical"]')?.getAttribute('href'))).toBeTruthy();
});

test('seo: H1 heading', async ({ page }) => {
  await page.goto('/');
  expect(await page.locator('h1').count()).toBeGreaterThanOrEqual(1);
});

test('seo: images have alt', async ({ page }) => {
  await page.goto('/');
  const total = await page.locator('img').count();
  const withAlt = await page.locator('img[alt]').count();
  expect(withAlt).toBe(total);
});
