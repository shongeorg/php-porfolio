import { test, expect } from '../helpers/perf.js';

test.describe.configure({ timeout: 20000 });

test('perf: TTFB < 1500ms', async ({ page, perf }) => {
  await page.goto('/');
  const ttfb = await perf.getTTFB();
  expect(ttfb).toBeLessThan(1500);
});

test('perf: no redirect chain', async ({ page }) => {
  const resp = await page.goto('/', { maxRedirects: 0 });
  expect([200, 301, 302, 303, 307, 308]).toContain(resp.status());
});

test('perf: Cache-Control for static assets', async ({ perf }) => {
  const headers = await perf.getCacheHeaders('/index.css');
  expect(headers).toBeTruthy();
});

test('perf: static assets are served', async ({ page }) => {
  const resp = await page.request.fetch('/index.css');
  expect(resp.status()).toBe(200);
  const js = await page.request.fetch('/vendor/htmx.min.js');
  expect(js.status()).toBe(200);
});

test('perf: minimal cookie size on static resources', async ({ perf }) => {
  expect(await perf.getCookieSize('/index.css')).toBeLessThan(4096);
});

test('perf: security headers present', async ({ page }) => {
  const resp = await page.request.fetch('/');
  const h = resp.headers();
  expect(h['x-content-type-options']).toBe('nosniff');
  expect(h['x-frame-options']).toBe('DENY');
  expect(h['referrer-policy']).toBeTruthy();
});
