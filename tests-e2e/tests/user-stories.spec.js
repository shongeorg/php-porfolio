import { test, expect } from '@playwright/test';

const BASE = process.env.BASE_URL || 'http://localhost:3000';

async function loginAdmin(page) {
  await page.goto(`${BASE}/admin/login`);
  await page.fill('#username', 'admin');
  await page.fill('#password', 'admin');
  await Promise.all([
    page.waitForURL('**/admin', { timeout: 10000 }),
    page.click('button[type="submit"]'),
  ]);
}

test('U1: guest sees portfolio, projects, GitHub, nav, footer', async ({ page }) => {
  await page.goto(`${BASE}/`);
  await expect(page.locator('h1').first()).toBeVisible();
  await expect(page.locator('.project-card').first()).toBeVisible();
  await expect(page.locator('.site-header')).toBeVisible();
  await expect(page.locator('.site-footer')).toBeVisible();
  await expect(page.locator('.github-panel')).toBeVisible();
  await expect(page.locator('.tag').first()).toBeVisible();
});

test('U2: guest paginates projects', async ({ page }) => {
  await page.goto(`${BASE}/`);
  await expect(page.locator('.pagination')).toBeVisible();
  const page1 = await page.locator('.project-card').count();
  await page.click('.pagination >> text=Далі');
  await expect(page).toHaveURL(/page=2/);
  const page2 = await page.locator('.project-card').count();
  expect(page1).toBeGreaterThan(0);
  expect(page2).toBeGreaterThan(0);
});

test('U3: guest opens project detail by slug', async ({ page }) => {
  await page.goto(`${BASE}/`);
  const siteLink = page.locator('.project-card__footer a.btn--primary').first();
  await expect(siteLink).toBeVisible();
  await expect(siteLink).toHaveAttribute('href', /\/projects\//);
  const detail = await siteLink.getAttribute('href');
  await page.goto(detail);
  await expect(page).toHaveURL(/\/projects\//);
  await expect(page.locator('h1').first()).toBeVisible();
});

test('U4: admin logs in with admin/admin and session persists', async ({ page }) => {
  await loginAdmin(page);
  await expect(page).toHaveURL(/\/admin$/);
  await page.goto(`${BASE}/admin/projects`);
  await expect(page.locator('#projects-panel')).toBeVisible();
});

test('U5: protected admin routes require auth', async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  const resp = await page.goto(`${BASE}/admin/projects`);
  await expect(page).toHaveURL(/\/admin\/login/);
  await context.close();
});

test('U6: admin creates a project (HTMX)', async ({ page }) => {
  await loginAdmin(page);
  await page.goto(`${BASE}/admin/projects`);
  await page.fill('#project-form-create-title', 'Playwright Project');
  await page.fill('#project-form-create-tags', 'PHP, HTMX');
  await page.click('#project-form-create button[type="submit"]');
  await expect(page.locator('#admin-message')).toContainText('Проєкт створено');
  await expect(page.locator('text=Playwright Project').first()).toBeVisible();
});

test('U7: admin edits a project (separate page)', async ({ page }) => {
  await loginAdmin(page);
  await page.goto(`${BASE}/admin/projects`);
  await page.locator('a[title="Редагувати"]').first().click();
  await expect(page).toHaveURL(/\/admin\/projects\/\d+\/edit/);
  await page.fill('#project-form-edit-title', 'Playwright Edited');
  await page.click('#project-form-edit button[type="submit"]');
  await expect(page).toHaveURL(/\/admin\/projects$/);
});

test('U9: admin toggles visibility (HTMX)', async ({ page }) => {
  await loginAdmin(page);
  await page.goto(`${BASE}/admin/projects`);
  const before = await page.locator('.badge--active').count();
  await page.locator('button[title="Приховати"], button[title="Показати"]').first().click();
  await expect(page.locator('#admin-message')).toContainText(/Проєкт (приховано|показано)/);
  const after = await page.locator('.badge--active').count();
  expect(after).not.toBe(before);
});

test('U10: admin reorders (HTMX)', async ({ page }) => {
  await loginAdmin(page);
  await page.goto(`${BASE}/admin/projects`);
  await page.locator('button[title="Нижче"]').first().click();
  await expect(page.locator('#admin-message')).toContainText('Порядок оновлено');
});

test('U14: invalid form input shows server validation', async ({ page }) => {
  await loginAdmin(page);
  await page.goto(`${BASE}/admin/projects`);
  await page.fill('#project-form-create-title', '');
  await page.click('#project-form-create button[type="submit"]');
  await expect(page.locator('#admin-message')).toContainText('Назва проєкту');
});

test('U15: unknown route returns 404', async ({ page }) => {
  const resp = await page.goto(`${BASE}/definitely-not-here`);
  expect(resp.status()).toBe(404);
  await expect(page.locator('.error-page__code')).toContainText('404');
});

test('U16: wrong method returns 405', async ({ request }) => {
  const resp = await request.fetch(`${BASE}/admin/projects`, { method: 'PUT' });
  expect(resp.status()).toBe(405);
});

test('U8: admin deletes a project (HTMX)', async ({ page }) => {
  await loginAdmin(page);
  await page.goto(`${BASE}/admin/projects`);
  await page.fill('#project-form-create-title', 'Playwright Delete Me');
  await page.click('#project-form-create button[type="submit"]');
  await expect(page.locator('#admin-message')).toContainText('Проєкт створено');
  page.once('dialog', (dialog) => dialog.accept());
  const row = page.locator('tr', { hasText: 'Playwright Delete Me' }).first();
  await row.locator('button[title="Видалити"]').click();
  await expect(page.locator('#admin-message')).toContainText('Проєкт видалено');
  await expect(page.locator('text=Playwright Delete Me')).toHaveCount(0);
});
