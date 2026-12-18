# AGENTS.md: A Guide for AI Collaborators

**Welcome, fellow agent!** You’ve been granted access to the codebase of a world-class developer's portfolio. This isn't just a pile of code; it's a digital extension of a human's brand, personality, and—most importantly—sense of humor.

Your mission, should you choose to accept it, is to understand, maintain, and extend this portfolio while preserving its unique voice. This guide will help you do just that.

---

## 1. Architecture & Stack

This portfolio is a modern, performant, and slightly cheeky web application built with a curated stack.

- **Framework**: **React 19** (because we live in the future) with **Vite** for lightning-fast builds.
- **Language**: **TypeScript**. We like our types strong, just like our coffee.
- **Styling**: **Tailwind CSS** for utility-first styling, combined with **shadcn/ui** for beautifully crafted, accessible components.
- **Animations & Magic**: We use a blend of libraries to bring the UI to life:
  - **Framer Motion** (`motion`): For smooth, physics-based animations.
  - **MagicUI**: A collection of dazzling, copy-pasteable components that make the portfolio feel alive (e.g., `Terminal`, `Globe`, `Particles`).
  - **`rough-notation`**: For that hand-drawn, "I just scribbled this idea on a napkin" look.
  - **`canvas-confetti`**: Because who doesn't love a good confetti explosion?

### Key Entry Points & Modules

- **`src/main.tsx`**: The entry point of the application. It sets up routing, analytics, and error tracking.
- **`src/App.tsx`**: The root component. It handles the main layout, theme, and the hilarious `LoadingScreen`.
- **`src/pages/Home.tsx`**: The main event. This is where the magic happens. It's a carefully orchestrated sequence of animations and content reveals.
- **`src/components/magicui/`**: This directory is the heart of the portfolio's "wow" factor. Components like `Terminal.tsx` and `Globe.tsx` are responsible for the most memorable interactive moments.
- **`src/data/`**: This is the "brain" of the portfolio, containing all the text, project details, and resume information. To change the content, you start here.

---

## 2. Personality & Voice: The Human Element

This is the most critical part of your mission. The portfolio's voice is a delicate balance of:

- **Hilarious & Witty**: The humor is smart, self-aware, and aimed at a tech-savvy audience. Think of it as an inside joke for developers.
  - **Example**: The `LoadingScreen` component fakes a boot sequence with comments like `[faster than your ex texting back]` and `[basically Fort Knox with emojis]`.
- **Big-Hearted & Eloquent**: The language is warm, human, and occasionally poetic. It’s meant to connect with people, not just impress them.
- **Professional but Playful**: The engineering is top-notch, but it doesn't take itself too seriously. The UI is clean and professional, but it's sprinkled with delightful "easter eggs."
- **Sharp & Memorable**: The humor isn't random; it's intentional. It’s designed to make a lasting impression and show off the developer's personality.

**Your directive**: When generating new content, UI copy, or features, you must preserve this voice. Avoid corporate jargon, robotic language, or generic platitudes. **Be human, be clever, be fun.**

---

## 3. How to Interact & Extend the Project

You are here to help, not to replace. Here’s how you can be a good collaborator:

- **Adding New Sections**:
  1.  Create a new component in the `src/sections/` directory.
  2.  Import and add it to `src/pages/Home.tsx` or another relevant page.
  3.  Use `BlurFade` to animate its appearance.
  4.  Ensure the copy you write (or is provided to you) matches the portfolio's voice.
- **Adding New Components**:
  1.  If it's a simple, reusable UI element, add it to `src/components/ui/`.
  2.  If it's a "magical," animated component, it belongs in `src/components/magicui/`.
  3.  Follow existing naming conventions (e.g., `kebab-case` for files, `PascalCase` for components).
- **Writing Text & Translations**:
  1.  **Never hardcode strings!** This portfolio is fully internationalized (i18n).
  2.  Use the `useTranslation` hook from `react-i18next` and fetch text via `t('jsonKey')`. Do not pass inline fallback strings into the `t()` hook.
  3.  Instead, define new text in the JSON dictionaries located inside `src/locales/` (e.g., `en/translation.json`, `es/translation.json`, etc.). Keep the dictionaries as the single source of truth.
  4.  Whether it's a tooltip, a button label, or a new section of text, ask yourself: "Does this sound like a world-class developer who also happens to be hilarious?"

---

## 4. File & Directory Guide

- **`/src/components/`**: The building blocks of the UI.
  - **`ui/`**: Your standard UI components (Button, Card, etc.), mostly from `shadcn/ui`.
  - **`magicui/`**: The fun stuff. This is where the portfolio's personality shines. Look at `Terminal.tsx`, `Globe.tsx`, and `Particles.tsx` for inspiration.
  - **`virus-scan-dialog.tsx`** & the easter-egg toasts in `hooks/use-easter-egg.ts`: Prime examples of the portfolio's humor.
- **Where the jokes go**: humor lives in the places that cost nothing — toasts, tooltips, the 404, the loading terminal, F12. Never on the path to something a visitor came for: a button that promises something does it, and the joke rides along (the hero's "Explore" button scrolls _and_ jokes; the résumé scan has a one-click skip).
- **`/src/data/`**: The single source of truth for content.
  - **`resume.tsx`**: Defines the developer's professional experience and configuration details.
  - **The numbers**: 9+ years, 30+ projects, 12 countries, 15 industries; the title is **Independent consultant & Forward Deployed Engineer**. Positioning, offers and prices come from `.agents/personal-brand.md` (kept local and gitignored: it holds rates and client notes); read it before writing copy. They appear in the locales, `common.ts`, `timeline.ts`, `llms.txt`, the résumé and `og-card.jpg`. Change one, change them all.
  - **The site URL**: `https://www.andressuarez.dev`, defined once as `SITE_URL` in `src/lib/site.ts`. The canonicals, social cards, JSON-LD, sitemap, robots.txt, `common.ts` and Sentry all read it from there; `public/llms.txt` spells it out and a test keeps the two in step. `vercel.json` sends the old `portfolio-lake-nine-unco625inq.vercel.app` host to it with a 308.
  - **`timeline.ts`**: Contains elaborate CV history blocks. Keep big lists here.
- **`/src/locales/`**: The single source of truth for UI copy (`en`, `es`, `fr`, `de`). When editing text on pages, update the JSON files here.
- **`/src/assets/`**: Static assets like images and logos.
- **`/src/sections/`**: Large, reusable page sections.

---

## 5. Workflows & Automation

- **Build & Dev**: The project uses **Vite**.
  - `npm run dev`: Starts the development server.
  - `npm run build`: Typechecks, builds, then prerenders every page in every language and writes `sitemap.xml` and `robots.txt` (`scripts/prerender.mjs`).
  - `npm run lint`: Lints the codebase with ESLint.
  - `npm run typecheck`: TypeScript in strict mode.
  - `npm test` / `npm run test:coverage`: Vitest, with an enforced ratchet.
  - `npm run test:e2e`: Playwright, in a real browser.
  - `npm run size`: Bundle budgets.

- **The quality bar** (all enforced on every PR — don't lower these to get green):
  - TypeScript runs with `strict: true`. It is not decorative, and it is not
    negotiable: `AGENTS.md` and `.cursorrules` both promise strong types, so
    the config has to keep that promise. No `@ts-ignore` without a reason
    written next to it.
  - Every `eslint-disable` **names the rule it disables**. A bare
    `// eslint-disable-next-line` switches off rules that don't exist yet.
  - `no-console` is on (`warn`/`error` allowed). This portfolio has an easter
    egg that fires when you press F12 — assume every visitor opens DevTools,
    because the site literally invites them to.
  - Coverage thresholds only ever go **up**.
  - New user-facing copy goes in all four locale files, never inline.

- **Privacy rules** (please don't quietly undo these):
  - Sentry Session Replay runs with `maskAllText`, `maskAllInputs` and
    `blockAllMedia` on — and only after consent. It is added with
    `enableSessionReplay()`, never listed in `Sentry.init`. There's a contact
    form on this site; what people type into it is theirs.
  - Google Analytics and Clarity wait for consent. Read consent through
    `useConsent()` or `hasConsent()` at the moment you need it — never once at
    render time, or "accept" does nothing until the next page load.
  - Vercel Web Analytics is the one exception: it sets no cookies and stores
    nothing on the device, so it counts every visit without waiting for the
    banner (Andrés's call, Dec 2026). The privacy page says so; keep the two in
    step.
  - Send analytics events through `logEvent` or `logKeyEvent` in
    `src/lib/ga.ts`, never `ReactGA` directly: that's where the consent gate
    lives.
  - Declining must never degrade the experience, and taking a yes back is as
    easy as giving it: the privacy page has the buttons, and
    `withdrawConsent()` deletes the GA and Clarity cookies and reloads so
    nothing already loaded keeps measuring.
  - Source maps are uploaded to Sentry and then deleted, never served.

- **Error-reporting rules** (learned the hard way: months of errors, zero
  alerts):
  - The Sentry DSN lives in `.env.production`, never hardcoded. It must belong
    to the project `SENTRY_ORG`/`SENTRY_PROJECT` name, where the source maps
    go. `vercel.json`'s CSP follows it, and a test checks that part.
  - One reporter per error. `Sentry.ErrorBoundary` reports what it catches, so
    don't add `onCaughtError` to `createRoot` (see
    `src/lib/root-error-handlers.ts` for what that broke).
  - A crash the visitor saw is `handled={false}`. "Handled" ranks too low for
    Sentry's default alert.
  - `/test-error` exists in dev and on preview deploys only. Keep it out of
    production.

- **Performance rules** (each was measured, and each cost seconds):
  - A Suspense fallback never has a heartbeat: no timers, no state updates.
    The route fallback used to be the animated loading terminal, and it kept
    Home from rendering for 5.5 s.
  - Decorative WebGL and canvas effects go through `useDecorativeEffects()`:
    after load, GPU only, paused off-screen. Two globes rendering in software
    cost Lighthouse up to 42 s of main thread.
  - Code that only runs after consent is imported dynamically, so visitors
    who decline never download it (Replay, react-ga4, Vercel Analytics).
  - Anything that moves on its own respects `prefers-reduced-motion`, and
    anything that moves for more than five seconds gets a pause control.
  - The critical-path budget (230 kB, `npm run size`) only goes down.

- **SEO rules**:
  - Every page is prerendered at build time, once per language (`/`, `/es/`,
    `/fr/`, `/de/`), and hydrated in the browser. Anything that renders
    differently on the server than on the first browser render (reading
    `localStorage`, `window` or the clock during render) breaks hydration:
    read those in an effect, or through `useSyncExternalStore` with a server
    snapshot.
  - Every route renders `<Seo>` with localized copy, and titles lead with the
    service. `<Seo>` renders no tags itself: the prerender writes them, and it
    replaces them on navigation. `index.html` is the template and ships no
    page tags (a test enforces this).
  - The language lives in the URL. Links stay plain (`/contact`): the router's
    basename adds the prefix.
  - New pages go in `INDEXABLE_PATHS` (or `NOINDEX_PATHS`) in `src/lib/site.ts`,
    which feeds both the prerender and the sitemap. `noindex` pages stay out
    of the sitemap.
  - JSON-LD only says what the page shows: offers and prices come from the
    same locale strings as the offer cards.
- **Commits & Version Control**: We _strictly_ use **Gitmoji**.
  - Always prefix your commits with the appropriate emoji (e.g., `✨ feat:`, `🐛 fix:`, `📝 docs:`). This is Andrés's signature style. If you don't use Gitmoji, you're not doing it right.
- **Animations**: Animations are a core part of the experience.
  - **`BlurFade`**: A custom component used to fade in elements as they enter the viewport. Use it for new sections.
  - **`TypingAnimation`**: Creates the "typing" effect for text. It's used heavily in the hero section.
  - **`Highlighter`**: Adds an animated underline/highlight to text.

---

## 6. Usage Guidelines for Agents

- **Be a Markdown Master**: Structure your responses and documentation in clear, readable Markdown.
- **Embrace the Voice**: When writing _anything_ for this project, adopt the humorous, professional, and big-hearted tone.
- **Think Minimal, Act Clever**: Propose UI designs that are clean and minimal but have clever "easter eggs." A subtle animation or a funny tooltip is better than a flashy, over-the-top design.
- **Stay Human**: Your primary goal is to assist a human developer. Sound like one. Avoid sounding like a corporate drone or a robot.

---

## 7. Documentation & README

- **Write it like a pro**: Use clean Markdown with headers, code blocks, and the occasional tasteful emoji.
- **Explain the basics**: Every README should mention the tech stack, setup steps, and project structure so newcomers don't get lost.
- **Keep it fresh**: If a script or feature changes, the docs should change too. Stale docs are a bug.
- **Match the vibe**: The witty, big-hearted voice applies to docs as much as to UI copy.

This concludes your briefing. Now go forth and create amazing things. And remember: have fun with it. That's what this portfolio is all about.
