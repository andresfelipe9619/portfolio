/**
 * Bundle budgets.
 *
 * "Critical path" is derived from dist/index.html instead of guessed from chunk
 * names: it's exactly the set of scripts the browser has to fetch before first
 * render — the entry plus everything it modulepreloads. The previous budget
 * matched two hand-picked globs (index-*, react-*) while three more eager
 * chunks (sentry, motion, i18n) were silently counted as "lazy", so the gate
 * measured 146 kB of a 266 kB critical path and could never trip on the rest.
 *
 * Deriving it means a new eager chunk is counted the day it appears.
 */
const fs = require('node:fs');
const path = require('node:path');

const indexHtml = path.join(__dirname, 'dist', 'index.html');
if (!fs.existsSync(indexHtml)) {
  throw new Error(
    'size-limit measures the built output. Run `npm run build` first.',
  );
}

const html = fs.readFileSync(indexHtml, 'utf8');
const eager = [...html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.js)"/g)].map(
  (match) => `dist/${match[1]}`,
);

if (eager.length === 0) {
  throw new Error('Found no scripts in dist/index.html — did the build fail?');
}

module.exports = [
  {
    name: 'Critical path (every script index.html loads before first render)',
    path: eager,
    // 267 kB until Session Replay, react-ga4, Vercel Analytics and the file
    // explorer stopped shipping to everyone up front. Locked just above
    // today's 223 kB, so the saving can't quietly erode.
    limit: '230 kB',
  },
  {
    name: 'Lazy chunks (routes, effects, dictionaries, consent-only code)',
    path: ['dist/assets/*.js', ...eager.map((file) => `!${file}`)],
    // Grew from 79 to 129 kB on purpose: Replay (~35 kB), react-ga4 and
    // Vercel Analytics moved here from the critical path, and now download
    // only after a visitor consents. The explorer waits for its first open.
    // 135 → 146 kB with the consulting repositioning: the es/fr/de
    // dictionaries carry the offers, stories, booking intake and checklist
    // copy (~3 kB brotli each). A visitor downloads one of them, never all
    // three, so the real cost per visit is ~3 kB. Removing the unused skills
    // and OSS-highlight copy clawed back ~1 kB of it.
    // 146 → 200 kB, approved by Andrés (Dec 2026) so the project globe can
    // tell fuller client stories. These chunks load on demand, never before
    // first render; the critical-path budget above is unchanged.
    limit: '200 kB',
  },
  {
    name: 'Styles',
    path: 'dist/assets/*.css',
    limit: '40 kB',
  },
];
