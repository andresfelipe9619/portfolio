# 🚀 Developer Portfolio

> Welcome to the code behind a world‑class developer's digital playground. It's fast, minimal, and just cheeky enough to be memorable.

**Live at [andressuarez.dev](https://www.andressuarez.dev)**, the site of Andrés Suárez, independent consultant and Forward Deployed Engineer: [services](https://www.andressuarez.dev/#offers) · [open source](https://www.andressuarez.dev/oss) · [book a call](https://www.andressuarez.dev/contact)

[![React](https://img.shields.io/badge/React-19-blue.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-7-purple.svg)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC.svg)](https://tailwindcss.com/)
[![License: MIT No Resale](https://img.shields.io/badge/License-MIT_No_Resale-yellow.svg)](./LICENSE)

<!-- Repository Stats -->

[![GitHub stars](https://img.shields.io/github/stars/andresfelipe9619/portfolio?style=flat&color=yellow)](https://github.com/andresfelipe9619/portfolio/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/andresfelipe9619/portfolio?style=flat&color=orange)](https://github.com/andresfelipe9619/portfolio/network/members)
[![Views](https://komarev.com/ghpvc/?username=andresfelipe9619-portfolio&label=views&color=blue&style=flat)](https://github.com/andresfelipe9619/portfolio)

A modern, performant, and highly interactive web application built with a curated stack. This portfolio balances professional engineering with a playful, big-hearted personality.

---

## ✨ Feature Inventory (What the app can actually do)

### Core experience

- **A hero that never makes you wait**: the headline's first line is on screen from the first frame; the rest types in as setup and punchline in about two seconds, once per session (and not at all for reduced-motion visitors). Every section renders straight away, and scrolling is never locked.
- **Decoration waits its turn**: the WebGL globes and the particle field start after the page has loaded, only where a GPU will draw them, and stop painting when they scroll out of view. A GPU-less laptop used to spend tens of seconds of main thread on them.
- **Motion with manners**: `prefers-reduced-motion` is honoured everywhere (CSS animations, motion/react, typing, highlights, particles, confetti), and every marquee has a real pause button, as WCAG 2.2.2 asks of anything that moves for more than five seconds.
- **Optional cinematic loading terminal**: Shows a fake-but-delightful boot sequence (network, TLS, i18n, render metrics, geo lookup) with a skip button, controlled by `VITE_LOADING_SCREEN_ENABLED`.
- **Fast route transitions**: Page-level code splitting with React `lazy` + `Suspense` for better initial load and smoother route hops.
- **Draggable “file explorer” overlay**: A movable and resizable mini explorer panel that can be toggled from the header.
- **Keyboard shortcut support**: `Cmd/Ctrl + E` opens/closes the explorer.

### Internationalization & localization

- **Fully localized UI** via `react-i18next` + `i18next`.
- **4 languages out of the box**: English, Spanish, French, German.
- **Language auto-detection + persistence**: Detects language from `?lng=` links, cookies, localStorage and the browser (a `de-DE` browser gets German), and caches the choice in cookie + localStorage.
- **Lazy dictionaries**: only English ships in the main bundle; the others arrive as small chunks the first time they're needed, and the page waits for them rather than flashing the wrong language.
- **Animated language selector with audio cues** per language.

### Easter eggs & playful interactions

- **Time-based easter eggs**: Shows toasts when users “linger” on pages like `/projects` and `/oss`.
- **Suspicious-path easter egg**: Visiting paths like `/admin`, `/.env`, `/wp-admin`, etc. triggers a funny security toast.
- **DevTools-shortcut easter egg**: Detects F12 and common inspect shortcuts and responds with a playful toast.
- **Completion easter egg for language nerds**: Selecting all supported languages in one session unlocks a hidden toast.
- **“Explore My Universe”** scrolls you to the work, and a toast gently points out you could have just scrolled.
- **“Virus scan” resume flow**: Fake scan dialog before download, with progress + comic “threat names” — and a one-click skip for anyone in a hurry.
- **Confetti-powered navigation**: “Let’s Talk” interaction fires confetti and then redirects to contact.

### AI & MCP compatibility

- **WebMCP support** when `navigator.modelContext` is available.
- **Registered MCP tools in-browser**:
  - `navigate_to_page(path)`
  - `get_contact_info()`
- **LLM discoverability document** at `public/llms.txt` describing routes and available model tools.

### SEO, discoverability, and social metadata

- **Prerendered pages**: `npm run build` renders every page in every language
  (`/`, `/es/`, `/fr/`, `/de/`) to static HTML (`scripts/prerender.mjs`), which
  the browser hydrates. Crawlers, link previews and AI search read real
  content instead of an empty `<div id="root">`.
- **Per-page metadata** via a shared `<Seo>` component: localized title (leading
  with the service), description, canonical, hreflang for every language plus
  `x-default`, Open Graph and Twitter cards (`public/og-card.jpg`), or `noindex`.
- **Structured data (JSON-LD)**: `Person`, `ProfessionalService` with the four
  offers and their prices, and `FAQPage` on the home page; an `Article` per case
  study.
- **Generated sitemap and robots.txt**, written at build time from the same route
  list (`src/lib/site.ts`), with hreflang alternates and git-based `lastmod`.
  `noindex` pages like `/blog` are left out on purpose.
- **One host**: `https://www.andressuarez.dev` (`SITE_URL`); the old vercel.app
  host redirects there with a 308.
- **Custom 404** on a catch-all route, so unknown URLs stop returning a blank
  page behind an HTTP 200.
- **`<html lang>` follows the language the text is actually in** — including
  staying on English if a dictionary download fails.
- **PWA-style manifest wiring** through `public/manifest.json`.

### Analytics, observability, and error handling

- **Consent-gated by default**: GA4, Vercel Analytics, Microsoft Clarity and Sentry
  Session Replay all wait for an explicit yes, and start the moment it's given —
  no reload needed. Decline and the site behaves identically.
- **Google Analytics 4** and **Microsoft Clarity**, both loaded from modules (no
  inline scripts). Their production IDs live in the committed `.env.production`,
  which only `vite build` reads — so local development never pollutes
  production dashboards.
- **Sentry instrumentation** with router tracing for everyone (no PII, no
  cookies), and session replay — fully masked — only after consent.
- **One DSN, one project**: the DSN lives in `.env.production` next to the
  analytics IDs, and a test keeps the CSP's report endpoint in `vercel.json`
  pointing at the same Sentry project. It has to be the project the source maps
  go to, too. For months it wasn't, and no alert ever came.
- **Honest environments**: Vercel labels events `production` or `preview`;
  anything built elsewhere (a laptop, CI, Lighthouse) is `local`, so it can't
  pass for the live site.
- **One report per crash**: the error boundary reports what it catches, marked
  unhandled so it clears the bar for Sentry's default alert. The root's
  `onUncaughtError` and `onRecoverableError` hooks cover the rest.
- **Custom Sentry Error Boundary UI** whose "Submit Diagnostic Report" files
  visitor feedback against the event that was actually sent.
- **Sentry test route** (`/test-error`) in development and on Vercel preview
  deploys, never in production. Open it on a PR's preview to follow an error
  all the way to the alert email.

### Content & interaction modules

- **Timeline-driven project/case-study system** using structured data + flattening logic.
- **Project detail modal** opened from testimonial interactions.
- **Open Source section** grouped by category with animated cards.
- **Contact form flow** with async submit, status feedback, and analytics events.
- **Reusable “magic” visual system** (particles, globe, blur fades, typing animation, highlights, dock UI, etc.).
- **Theme system** with persisted preference (`light` / `dark` / `system`).

### Quality and performance guardrails

This is the part that's easy to claim and harder to keep true, so here's the
bar as it actually stands. Every number below was measured, and every gate has
been checked in both directions — it passes today, and it fails when broken.

| Gate                 | Enforced by                            | Current                        |
| -------------------- | -------------------------------------- | ------------------------------ |
| TypeScript `strict`  | `npm run typecheck`                    | ✅ zero errors                 |
| ESLint               | `npm run lint`                         | ✅ zero warnings               |
| Named suppressions   | `eslint-comments/no-unlimited-disable` | ✅ bare disables rejected      |
| Prettier             | `npm run format:check`                 | ✅ clean                       |
| Unit tests           | `npm run test:coverage`                | 220 tests                      |
| Coverage ratchet     | vitest `thresholds`                    | 38% overall, 63% first-party   |
| End-to-end           | `npm run test:e2e` (Playwright)        | 66 (33 each, desktop + mobile) |
| Critical-path JS     | `npm run size`                         | 223 kB / 230 kB (brotli)       |
| Prod vulnerabilities | `npm audit --omit=dev`                 | ✅ zero                        |
| SAST                 | CodeQL (`security-and-quality`)        | every PR + weekly              |
| Page quality         | Lighthouse CI                          | perf 98+, a11y & SEO 100       |

All of it runs in CI on every pull request ([`.github/workflows/`](.github/workflows/)).

A few notes on honesty:

- **Coverage.** The headline is dragged down by `src/components/magicui/` —
  vendored canvas/WebGL components that jsdom can't meaningfully execute.
  Those are covered by Playwright, where a real browser runs them. The
  threshold is a **ratchet**: set to what the suite achieves, and it only
  goes up.
- **Critical path.** 223 kB is every script `index.html` loads before first
  render, measured straight from the built HTML rather than guessed from
  chunk names. It was 267 kB until Session Replay, react-ga4, Vercel
  Analytics and the file explorer stopped shipping to everyone: code that
  only runs after consent now downloads on consent. The budget sits just
  above today's number so the saving can't quietly erode.
- **Page performance.** On Lighthouse's desktop profile every page scores
  98–99, Home included (it was 56). On the mobile profile, a slow 4G phone,
  Home scores about 80 and the inner pages 84–86: a client-rendered page has
  to download and run its JavaScript before the headline can paint. Going
  further means pre-rendering the hero's HTML, which is its own project on a
  site that speaks four languages. CI holds every page to 90+ on desktop.

- **Security headers** (HSTS, nosniff, frame-deny, Referrer-Policy,
  Permissions-Policy) plus a Report-Only CSP with no `'unsafe-inline'` for
  scripts, all served from `vercel.json`. Violations are reported to Sentry.
- **Source maps stay private** — uploaded to Sentry for symbolication, then
  deleted rather than served.
- **Measurement waits for consent.** Google Analytics, Clarity, Vercel
  Analytics and Sentry Session Replay start only after a visitor says yes, and
  declining costs them nothing. Sentry error reports run for everyone: no
  PII, no cookies, and they're how we find out something broke.

For a deep dive into the underlying systems, check out [ARCHITECTURE.md](ARCHITECTURE.md).

## 🤖 For AI Agents

This project embraces AI collaboration! If you are an AI assistant (Cursor, Windsurf, Copilot, etc.), please read:

- [AGENTS.md](AGENTS.md) - For our tone of voice, personality guidelines, and how to contribute without sounding like a robot.
- [ARCHITECTURE.md](ARCHITECTURE.md) - For the technical layout, routing, and data flow.

## 🚀 Getting Started

Clone the repository and jump right in:

```bash
# Node version is pinned in .nvmrc
nvm use

# Install dependencies
npm install

# Copy the env template — everything in it is optional
cp .env.example .env

# Start the development server
npm run dev

# Check code quality & formatting
npm run lint
npm run format:check

# Typecheck (strict mode, no escape hatches)
npm run typecheck

# Run tests (keep the jokes bug-free)
npm test

# Run tests with coverage report
npm run test:coverage

# Drive a real browser through the whole thing
npm run test:e2e

# Create a production build
npm run build

# Preview the build locally
npm run preview

# Check the bundle against its budget
npm run size
```

> **Heads up:** none of the env vars are required. Leave them blank and the
> site runs identically, just without analytics — which is also what every
> visitor gets until they accept the consent banner.

## 📝 Committing Code (The Andrés Way)

This project strictly enforces **[Gitmoji](https://gitmoji.dev/)** for all commit messages. This is a signature style choice.

- Always prefix commits with the appropriate emoji + type.
- Example: `✨ feat: Add new magical component` or `🐛 fix: Resolve responsive layout issue`.
- If a commit lacks a Gitmoji, it lacks soul.

## 📁 Project Structure

```text
src/
├─ assets/          # Static assets, images, and logos
├─ components/      # UI building blocks
│  ├─ magicui/      # The "wow" factor (animations, interactive parts)
│  └─ ui/           # Standard, accessible shadcn/ui components
├─ data/            # The "brain": resume info, large project details, configs
├─ hooks/           # Reusable custom React hooks
├─ lib/             # Utility functions and library wrappers
├─ locales/         # i18n JSON translation dictionaries (en, es, fr, de)
├─ pages/           # Route-level components (Home, etc.)
└─ sections/        # Large, reusable page sections (Hero, About, etc.)
```

## 📝 License

MIT No Resale License. Hack away, deploy for clients, just don't hawk this code or its carbon-copy parts for direct resale. See [LICENSE](LICENSE) for the fine print.
