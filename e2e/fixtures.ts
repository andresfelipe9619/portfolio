import { test as base, expect } from '@playwright/test';

/**
 * Third-party measurement endpoints. Production builds carry real GA and
 * Clarity IDs (see .env.production), so without this every CI run that
 * accepts the consent banner would send genuine hits into the live
 * dashboards.
 */
const TRACKERS =
  /google-analytics\.com|googletagmanager\.com|clarity\.ms|\/_vercel\/insights\//;
const SENTRY = /ingest\.(?:[a-z]+\.)?sentry\.io/;

type Fixtures = {
  /**
   * Every tracker request the page *tried* to make. Each one is aborted
   * before it leaves the browser, but still recorded, so a test can assert
   * that nothing was attempted — which is the claim that matters.
   */
  trackerRequests: string[];
};

export const test = base.extend<Fixtures>({
  trackerRequests: [
    async ({ page }, use) => {
      const attempted: string[] = [];

      await page.route(
        (url) => TRACKERS.test(url.href),
        (route) => {
          attempted.push(route.request().url());
          return route.abort();
        },
      );
      // Error reports and traces from CI aren't worth anyone's Sentry quota.
      await page.route(
        (url) => SENTRY.test(url.href),
        (route) => route.abort(),
      );

      // The loading screen's IP lookup. A free API with a daily cap: when
      // ipapi.co rate-limits the runner, its 429 has no CORS header and the
      // console fills with errors that have nothing to do with the site.
      await page.route('https://ipapi.co/json/', (route) =>
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: { 'access-control-allow-origin': '*' },
          body: JSON.stringify({
            ip: '203.0.113.7',
            city: 'Testville',
            country_name: 'Playwright',
          }),
        }),
      );

      await use(attempted);
    },
    { auto: true },
  ],
});

export { expect };
