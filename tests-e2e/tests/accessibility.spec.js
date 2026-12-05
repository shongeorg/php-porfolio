import { test, expect } from '@playwright/test';

test.describe.configure({ timeout: 15000 });

test('a11y: all images have alt text', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  const images = await page.evaluate(() => Array.from(document.querySelectorAll('img')).map((img) => ({
    src: img.getAttribute('src') || img.getAttribute('data-src') || 'no-src',
    alt: img.getAttribute('alt'),
    hasAlt: img.hasAttribute('alt'),
    role: img.getAttribute('role'),
  })));
  const missing = images.filter((img) => !img.hasAlt || (img.alt === '' && img.role !== 'presentation'));
  expect(missing, missing.map((i) => i.src).join(', ')).toEqual([]);
});

test('a11y: all links have accessible names', async ({ page }) => {
  await page.goto('/');
  const bad = await page.evaluate(() => Array.from(document.querySelectorAll('a')).filter((a) => {
    const text = (a.textContent || '').trim();
    const aria = a.getAttribute('aria-label') || '';
    const title = a.getAttribute('title') || '';
    const imgAlt = a.querySelector('img')?.getAttribute('alt') || '';
    return !text && !aria && !title && !imgAlt;
  }).map((a) => a.outerHTML));
  expect(bad).toEqual([]);
});

test('a11y: all buttons have accessible names', async ({ page }) => {
  await page.goto('/admin/login');
  const bad = await page.evaluate(() => Array.from(document.querySelectorAll('button')).filter((b) => {
    const text = (b.textContent || '').trim();
    const aria = b.getAttribute('aria-label') || '';
    const title = b.getAttribute('title') || '';
    return !text && !aria && !title;
  }).map((b) => b.outerHTML));
  expect(bad).toEqual([]);
});

test('a11y: form inputs have labels', async ({ page }) => {
  await page.goto('/admin/login');
  const bad = await page.evaluate(() => Array.from(document.querySelectorAll('input, textarea, select')).filter((el) => {
    if (el.type === 'hidden' || el.type === 'submit' || el.type === 'button' || el.type === 'file') return false;
    const id = el.getAttribute('id');
    const hasLabel = id && document.querySelector(`label[for="${id}"]`);
    const aria = el.getAttribute('aria-label') || el.getAttribute('aria-labelledby');
    const wrapped = el.closest('label');
    return !hasLabel && !aria && !wrapped;
  }).map((el) => el.outerHTML));
  expect(bad).toEqual([]);
});

test('a11y: proper heading hierarchy', async ({ page }) => {
  await page.goto('/');
  const headings = await page.evaluate(() => Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,h6')).map((h) => Number(h.tagName[1])));
  expect(headings.filter((n) => n === 1).length).toBe(1);
  let prev = 0;
  for (const level of headings) {
    expect(level, `heading level jump to ${level}`).toBeLessThanOrEqual(prev + 1);
    prev = level;
  }
});

test('a11y: page has language attribute', async ({ page }) => {
  await page.goto('/');
  expect(await page.evaluate(() => document.documentElement.getAttribute('lang'))).toBeTruthy();
});

test('a11y: focus indicators are visible', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const outline = await page.evaluate(() => {
    const el = document.activeElement;
    const s = getComputedStyle(el);
    return { outline: s.outline, outlineStyle: s.outlineStyle, boxShadow: s.boxShadow };
  });
  expect(outline.outlineStyle !== 'none' || outline.outline !== 'none' || outline.boxShadow !== 'none').toBeTruthy();
});

test('a11y: skip to main content link', async ({ page }) => {
  await page.goto('/');
  const skip = page.locator('a.skip-link');
  await expect(skip).toHaveCount(1);
  await expect(skip).toHaveAttribute('href', /#main/);
});

test('a11y: no duplicate IDs', async ({ page }) => {
  await page.goto('/');
  const dupes = await page.evaluate(() => {
    const ids = Array.from(document.querySelectorAll('[id]')).map((el) => el.id);
    return ids.filter((id, i) => id && ids.indexOf(id) !== i);
  });
  expect(dupes).toEqual([]);
});

test('a11y: keyboard navigation works', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const tag = await page.evaluate(() => document.activeElement?.tagName);
  expect(['A', 'BUTTON', 'INPUT', 'TEXTAREA', 'SELECT']).toContain(tag);
});
