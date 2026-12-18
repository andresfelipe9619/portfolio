import { test as base, expect, type Locator } from '@playwright/test';

/**
 * Third-party measurement endpoints. Production builds carry real GA and
 * Clarity IDs (see .env.production), so without this every CI run that
 * accepts the consent banner would send genuine hits into the live
 * dashboards.
 */
const TRACKERS = /google-analytics\.com|googletagmanager\.com|clarity\.ms/;
/**
 * Vercel Web Analytics: cookieless, so it counts every visit without waiting
 * for the banner. Still aborted, so CI never lands in the live numbers.
 */
const VISIT_COUNTER = /\/_vercel\/insights\//;
const SENTRY = /ingest\.(?:[a-z]+\.)?sentry\.io/;

type Fixtures = {
  /**
   * Every tracker request the page *tried* to make. Each one is aborted
   * before it leaves the browser, but still recorded, so a test can assert
   * that nothing was attempted — which is the claim that matters.
   */
  trackerRequests: string[];
  /** Every cookieless visit-count request, aborted and recorded too. */
  visitCountRequests: string[];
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
  visitCountRequests: [
    async ({ page }, use) => {
      const attempted: string[] = [];
      await page.route(
        (url) => VISIT_COUNTER.test(url.href),
        (route) => {
          attempted.push(route.request().url());
          return route.abort();
        },
      );
      await use(attempted);
    },
    { auto: true },
  ],
});

export { expect };

/**
 * Waits until React has hydrated `locator`'s element, so its handlers are
 * wired up. Every page is prerendered, so its buttons and fields are on
 * screen (and clickable) before React has taken them over. A click lands on
 * nothing, and what a test types is replaced by the empty value React renders.
 * Lazy routes hydrate last, which is where CI kept catching it.
 */
export async function hydrated(locator: Locator): Promise<Locator> {
  await expect
    .poll(() =>
      locator.evaluate((node) =>
        Object.keys(node).some((key) => key.startsWith('__reactProps$')),
      ),
    )
    .toBe(true);
  return locator;
}
