import { test as base } from '@playwright/test';

export class PerfHelpers {
  constructor(page) { this.page = page; }

  async getTTFB() {
    return await this.page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0];
      return nav?.responseStart ?? 0;
    });
  }

  async getCacheHeaders(url) {
    const response = await this.page.request.fetch(url, { method: 'HEAD' });
    return {
      'cache-control': response.headers()['cache-control'] || '',
      etag: response.headers()['etag'] || '',
      'last-modified': response.headers()['last-modified'] || '',
      vary: response.headers()['vary'] || '',
    };
  }

  async getConnectionInfo() {
    return await this.page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0];
      return { protocol: nav?.nextHopProtocol || 'unknown', tls: nav?.tlsVersion || 'unknown' };
    });
  }

  async getCookieSize(url) {
    const response = await this.page.request.fetch(url);
    const setCookie = response.headersArray().filter((h) => h.name.toLowerCase() === 'set-cookie');
    return setCookie.reduce((acc, c) => acc + c.value.length, 0);
  }

  async checkBFCache() {
    await this.page.goto('/');
    await this.page.goto('/admin/login');
    await this.page.goBack();
    return await this.page.evaluate(() => new Promise((resolve) => {
      window.addEventListener('pageshow', (e) => resolve(e.persisted), { once: true });
    }));
  }
}

export const test = base.extend({
  perf: async ({ page }, use) => {
    await use(new PerfHelpers(page));
  },
});

export { expect } from '@playwright/test';
