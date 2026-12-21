import { test, expect, hydrated } from './fixtures';

/**
 * Puts the browser in the state of a returning visitor: hero animation already
 * seen, consent banner already answered. Most specs exercise the site proper,
 * not the first-run prompts — those live in consent.spec.ts.
 */
const asReturningVisitor = async (page: import('@playwright/test').Page) => {
  await page.addInitScript(() => {
    sessionStorage.setItem('hasSeenHero', 'true');
    localStorage.setItem('analytics-consent', 'denied');
  });
};

test.beforeEach(async ({ page }) => {
  await asReturningVisitor(page);
});

test.describe('routes', () => {
  const routes = [
    { path: '/', titleContains: 'Andrés Suárez' },
    { path: '/projects', titleContains: 'Projects' },
    { path: '/oss', titleContains: 'Open-source tools' },
    { path: '/contact', titleContains: 'fit call' },
    { path: '/checklist', titleContains: 'audit checklist' },
    { path: '/privacy', titleContains: 'Privacy' },
    { path: '/services/code-audit', titleContains: 'architecture audit' },
    { path: '/services/cloud-cost', titleContains: 'AWS cost review' },
    {
      path: '/es/consultor-software-colombia',
      titleContains: 'Consultor de software en Colombia',
    },
    { path: '/blog', titleContains: 'Blog' },
    {
      path: '/blog/before-you-inherit-code',
      titleContains: 'Inheriting code',
    },
    {
      path: '/es/blog/cut-aws-bill-without-rewrite',
      titleContains: 'factura de AWS',
    },
  ];

  for (const { path, titleContains } of routes) {
    test(`${path} loads with its own title`, async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveTitle(new RegExp(titleContains, 'i'));
      await expect(page.locator('body')).toBeVisible();
    });
  }

  // Home used to take 6–10 s to appear here, and this suite blamed the missing
  // GPU. The real cause was the route's loading fallback: an animated terminal
  // whose timer interrupted React's render of the incoming page every 25 ms, so
  // Home could only finish once the terminal ran out of lines.
  test('Home paints its headline promptly', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#hero')).toContainText(/built fast/i, {
      timeout: 3_000,
    });
  });

  test('an unknown URL renders the 404 page rather than a blank one', async ({
    page,
  }) => {
    await page.goto('/this-route-does-not-exist');

    await expect(page.getByText('404')).toBeVisible();
    await expect(page.getByTestId('not-found-path')).toContainText(
      '/this-route-does-not-exist',
    );
  });

  test('the 404 page routes back home', async ({ page }) => {
    await page.goto('/nope');
    await page.getByRole('button', { name: /back to home/i }).click();
    await expect(page).toHaveURL('/');
  });
});

/**
 * Environment noise, not application bugs: third-party beacons (Vercel
 * Analytics, Sentry, GA) are unreachable from a local preview, a restricted CI
 * network or behind an ad blocker. Asserting on those would make this test fail
 * for reasons that have nothing to do with the code, so we filter them out and
 * keep the assertion on errors the app itself produced.
 */
const ENVIRONMENT_NOISE = [
  /_vercel\/insights/i,
  /Vercel Web Analytics/i,
  /Failed to load resource/i,
  /ERR_TUNNEL_CONNECTION_FAILED/i,
  /ERR_CERT_AUTHORITY_INVALID/i,
  /ERR_NAME_NOT_RESOLVED/i,
  /ERR_BLOCKED_BY_CLIENT/i,
  /net::ERR_/i,
];

const isOurProblem = (message: string) =>
  !ENVIRONMENT_NOISE.some((pattern) => pattern.test(message));

test.describe('console hygiene', () => {
  test('the home page raises no uncaught exceptions', async ({ page }) => {
    const errors: string[] = [];

    // pageerror is the signal that matters: an uncaught exception in our code.
    page.on('pageerror', (err) => {
      if (isOurProblem(err.message)) errors.push(err.message);
    });
    page.on('console', (msg) => {
      if (msg.type() === 'error' && isOurProblem(msg.text())) {
        errors.push(msg.text());
      }
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    expect(errors).toEqual([]);
  });

  // Guards the debug logging that used to ship in Home and file-tree.
  test('the home page logs nothing to the console at all', async ({ page }) => {
    const logs: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'log' && isOurProblem(msg.text())) {
        logs.push(msg.text());
      }
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    expect(logs).toEqual([]);
  });
});

test.describe('internationalization', () => {
  test('html lang starts as a real language tag', async ({ page }) => {
    await page.goto('/');
    const lang = await page.locator('html').getAttribute('lang');
    expect(lang).toMatch(/^[a-z]{2}$/);
  });

  test('switching language updates the copy and html lang together', async ({
    page,
  }) => {
    await page.goto('/contact');
    await expect(page.locator('h1')).toContainText("Let's see if this");

    await page.getByRole('button', { name: /toggle language/i }).click();
    await page.getByRole('menuitem', { name: /Español/i }).click();

    await expect(page.locator('h1')).toContainText('Veamos si esto');
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    // The language lives in the URL, so it can be linked, shared and indexed.
    await expect(page).toHaveURL(/\/es\/contact$/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://www.andressuarez.dev/es/contact',
    );

    // Links inside the page stay in Spanish.
    await page
      .getByRole('link', { name: /Andrés Suárez/ })
      .first()
      .click();
    await expect(page).toHaveURL(/\/es\/?$/);

    // Back goes back across languages too.
    await page.goBack();
    await page.goBack();
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.locator('h1')).toContainText("Let's see if this");
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('an old ?lng= link lands on the language URL', async ({ page }) => {
    await page.goto('/contact?lng=fr');

    await expect(page).toHaveURL(/\/fr\/contact$/);
    await expect(page.locator('h1')).toContainText('Voyons si cela');
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  });

  test.describe('a first visit from a German browser', () => {
    // Just 'de-DE', the way Safari reports it. index.html's static lang="en"
    // used to outrank it, so these visitors got English.
    test.use({ locale: 'de-DE' });

    test('arrives in German, text and html lang alike', async ({ page }) => {
      await page.goto('/contact');

      await expect(page).toHaveURL(/\/de\/contact$/);
      await expect(page.locator('h1')).toContainText('Schauen wir');
      await expect(page.locator('html')).toHaveAttribute('lang', 'de');
    });

    // Slow the dictionary right down: the page may wait, but it must never
    // show English under lang="de" — the mismatch the review caught.
    test('never shows English text under a German tag while loading', async ({
      page,
    }) => {
      await page.route(/translation-[^/]*\.js$/, async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 1500));
        await route.continue();
      });

      const mismatches: string[] = [];
      await page.exposeFunction('reportMismatch', (text: string) =>
        mismatches.push(text),
      );
      await page.addInitScript(() => {
        new MutationObserver(() => {
          const h1 = document.querySelector('h1')?.textContent ?? '';
          if (document.documentElement.lang === 'de' && /Let's see/.test(h1)) {
            (
              window as unknown as { reportMismatch: (t: string) => void }
            ).reportMismatch(h1);
          }
        }).observe(document, {
          subtree: true,
          childList: true,
          attributes: true,
        });
      });

      await page.goto('/contact');
      await expect(page.locator('h1')).toContainText('Schauen wir');

      expect(mismatches).toEqual([]);
    });
  });
});

test.describe('contact form', () => {
  test('submits successfully and clears the form', async ({ page }) => {
    await page.route('**/api.web3forms.com/submit', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true }),
      }),
    );

    await page.goto('/contact');
    await hydrated(page.getByRole('button', { name: /request my fit call/i }));

    await page.getByLabel(/call you/i).fill('Ada Lovelace');
    await page.getByLabel(/email/i).fill('ada@example.com');
    await page
      .getByLabel(/trying to achieve/i)
      .fill('Your portfolio is lovely.');
    await page.getByRole('button', { name: /request my fit call/i }).click();

    await expect(page.getByLabel(/trying to achieve/i)).toHaveValue('', {
      timeout: 10_000,
    });
  });

  // The regression this whole review started from.
  test('keeps the draft when the API fails', async ({ page }) => {
    await page.route('**/api.web3forms.com/submit', (route) =>
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ success: false, message: 'boom' }),
      }),
    );

    await page.goto('/contact');
    await hydrated(page.getByRole('button', { name: /request my fit call/i }));

    const draft = 'This message must survive a server error.';
    await page.getByLabel(/call you/i).fill('Ada Lovelace');
    await page.getByLabel(/email/i).fill('ada@example.com');
    await page.getByLabel(/trying to achieve/i).fill(draft);
    await page.getByRole('button', { name: /request my fit call/i }).click();

    await expect(page.getByLabel(/trying to achieve/i)).toHaveValue(draft);
  });
});

test.describe('security headers and hygiene', () => {
  // The old version of this test read index.html, which never contains a
  // sourceMappingURL even when maps ship — so it could not fail. This one
  // reads every script the page loads eagerly, and asks for each one's map.
  test('no source maps are linked or served', async ({ page, request }) => {
    await page.goto('/');

    const scripts = await page
      .locator('script[type="module"][src], link[rel="modulepreload"][href]')
      .evaluateAll((elements) =>
        elements.map(
          (el) => el.getAttribute('src') ?? el.getAttribute('href') ?? '',
        ),
      );
    expect(scripts.length).toBeGreaterThan(0);

    for (const src of scripts) {
      const js = await (await request.get(src)).text();
      expect(js, `${src} links a source map`).not.toContain('sourceMappingURL');

      // Vercel's SPA rewrite answers any unknown path with index.html and a
      // 200, so check the body, not the status.
      const map = await (await request.get(`${src}.map`)).text();
      expect(map, `${src}.map is served`).not.toContain('"mappings"');
    }
  });

  test('the Sentry test route is not reachable in a production build', async ({
    page,
  }) => {
    await page.goto('/test-error');
    // Only dev servers and Vercel preview deploys get it (see App.tsx). This
    // build is neither, so it falls through to the 404 page.
    await expect(page.getByText('404')).toBeVisible();
  });
});

test.describe('accessibility basics', () => {
  test('every page has exactly one h1', async ({ page }) => {
    for (const path of [
      '/',
      '/projects',
      '/contact',
      '/checklist',
      '/privacy',
      '/services/forward-deployed',
      '/es/consultor-software-colombia',
      '/blog',
      '/blog/cut-aws-bill-without-rewrite',
      '/nope',
    ]) {
      await page.goto(path);
      await expect(page.locator('h1')).toHaveCount(1);
    }
  });

  test('the explorer toggle is reachable and labelled', async ({ page }) => {
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'Toggle Explorer' });
    await expect(toggle).toBeVisible();
  });

  test('images carry alt attributes', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const missingAlt = await page.locator('img:not([alt])').count();
    expect(missingAlt).toBe(0);
  });
});

test.describe('motion', () => {
  const logoStrip = (page: import('@playwright/test').Page) =>
    page.locator('#clients .animate-marquee').first();
  const playState = (page: import('@playwright/test').Page) =>
    logoStrip(page).evaluate((el) => getComputedStyle(el).animationPlayState);

  test('reduced-motion visitors get a still page, all the words at once', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');

    // No typing: the punchline is there from the start.
    await expect(page.locator('#hero')).toContainText('work.', {
      timeout: 3_000,
    });

    await logoStrip(page).scrollIntoViewIfNeeded();
    expect(await playState(page)).toBe('paused');
    // Nothing moves, so there's nothing to pause.
    await expect(
      page.locator('#clients').getByRole('button', { name: /pause/i }),
    ).toBeHidden();
  });

  // WCAG 2.2.2: anything moving for more than five seconds needs a stop
  // button, and hover-to-pause doesn't reach keyboards or touchscreens.
  test('the logo strip can be paused with a real button', async ({ page }) => {
    await asReturningVisitor(page);
    await page.goto('/');
    // The section, not the strip: Playwright waits for an element to stop
    // moving before scrolling to it, and a running marquee never does.
    await page.locator('#clients').scrollIntoViewIfNeeded();
    expect(await playState(page)).toBe('running');

    const pause = page
      .locator('#clients')
      .getByRole('button', { name: /pause/i });
    // On screen, where a visitor can see it. click() scrolls to its target
    // first, so this passed while the button sat 3,500 px to the page's right.
    await expect(pause).toBeInViewport();
    await (await hydrated(pause)).click();
    // Hover and focus pause it too, so take both away: this proves the button.
    await page.mouse.move(0, 0);
    await page.evaluate(() => (document.activeElement as HTMLElement)?.blur());

    expect(await playState(page)).toBe('paused');
  });

  // A click leaves the pointer on the button and focus inside it. Both used to
  // count as hovering the strip, so "resume" changed the label while the strip
  // stayed frozen until the visitor moved the mouse away and tabbed out.
  test('the logo strip resumes the moment its button says so', async ({
    page,
  }) => {
    await page.goto('/');
    const clients = page.locator('#clients');
    await clients.scrollIntoViewIfNeeded();

    await (
      await hydrated(clients.getByRole('button', { name: /pause/i }))
    ).click();
    await clients.getByRole('button', { name: /resume/i }).click();

    // No mouse.move and no blur: the pointer and focus stay where they were.
    expect(await playState(page)).toBe('running');

    // Focus on the logos themselves still holds it, for anyone tabbing through.
    await logoStrip(page).getByRole('link').first().focus();
    expect(await playState(page)).toBe('paused');
  });

  // For much of every loop, the strip's copies are what's on screen. Marking
  // them inert left the logos a visitor could see ignoring the mouse: no link,
  // no tooltip, no pause on hover.
  test('every logo on screen answers the mouse', async ({ page }) => {
    await page.goto('/');
    const clients = page.locator('#clients');
    await clients.scrollIntoViewIfNeeded();
    // Hold it still, so each logo stays where it was measured.
    await (
      await hydrated(clients.getByRole('button', { name: /pause/i }))
    ).click();

    const answers = await clients.evaluate((section) =>
      [...section.querySelectorAll('a')]
        .filter((link) => {
          const box = link.getBoundingClientRect();
          return (
            box.left >= 0 &&
            box.right <= innerWidth &&
            box.top >= 0 &&
            box.bottom <= innerHeight
          );
        })
        .map((link) => {
          const box = link.getBoundingClientRect();
          const x = box.left + box.width / 2;
          const y = box.top + box.height / 2;
          return link.contains(document.elementFromPoint(x, y));
        }),
    );

    expect(answers.length).toBeGreaterThan(0);
    expect(answers).not.toContain(false);
  });
});

test.describe('prerendered pages', () => {
  // What crawlers, link previews and AI search get: no JavaScript at all.
  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('every page ships its content, language and head', async ({
      page,
    }) => {
      await page.goto('/es/projects');

      await expect(page.locator('html')).toHaveAttribute('lang', 'es');
      await expect(page.locator('h1')).toContainText('Proyectos');
      await expect(page).toHaveTitle(/Proyectos SaaS/);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        'https://www.andressuarez.dev/es/projects',
      );
      await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute(
        'href',
        'https://www.andressuarez.dev/projects',
      );
    });

    test('the home page carries its structured data and FAQ answers', async ({
      page,
    }) => {
      await page.goto('/');

      const types = await page
        .locator('script[type="application/ld+json"]')
        .evaluateAll((nodes) =>
          nodes.map((n) => JSON.parse(n.textContent ?? '{}')['@type']),
        );
      expect(types).toEqual([
        'WebSite',
        'Person',
        'ProfessionalService',
        'FAQPage',
      ]);
      await expect(page.locator('#faq')).toContainText('NDA by default');
    });
  });

  // Hydration that fails quietly rebuilds the page from scratch: it still
  // looks fine, but every prerendered node is thrown away (and with it the
  // point of prerendering). Tag nodes before the app starts; they must survive.
  for (const path of ['/', '/es/', '/de/projects', '/fr/contact']) {
    test(`${path} hydrates instead of rendering again`, async ({ page }) => {
      await page.addInitScript(() => {
        document.addEventListener('DOMContentLoaded', () => {
          const w = window as unknown as { __prerendered: Element[] };
          w.__prerendered = [
            ...document.querySelectorAll('#root main, #root h1, #root section'),
          ];
        });
      });

      await page.goto(path);
      await page.waitForLoadState('networkidle');

      const { tagged, kept } = await page.evaluate(() => {
        const nodes = (window as unknown as { __prerendered: Element[] })
          .__prerendered;
        return {
          tagged: nodes.length,
          kept: nodes.filter((n) => n.isConnected).length,
        };
      });
      expect(tagged).toBeGreaterThan(0);
      expect(kept).toBe(tagged);
    });
  }

  test('an unknown URL answers 404, not a cheerful 200', async ({ page }) => {
    const response = await page.goto('/definitely/not/here');
    expect(response?.status()).toBe(404);
    await expect(page.locator('h1')).toContainText('off the map');
  });

  test('the sitemap lists every language on the site host', async ({
    request,
  }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text();
    expect(sitemap).toContain('<loc>https://www.andressuarez.dev/es/</loc>');
    expect(sitemap).toContain(
      'hreflang="de" href="https://www.andressuarez.dev/de/projects"',
    );
    // The articles are in English and Spanish; the list in all four.
    expect(sitemap).toContain('/de/blog</loc>');
    expect(sitemap).toContain('/es/blog/before-you-inherit-code</loc>');
    expect(sitemap).not.toContain('/fr/blog/before-you-inherit-code');
    // The Colombia page is in Spanish only.
    expect(sitemap).toContain('/es/consultor-software-colombia</loc>');
    expect(sitemap).not.toContain('/fr/consultor-software-colombia');

    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toContain(
      'Sitemap: https://www.andressuarez.dev/sitemap.xml',
    );
  });
});
