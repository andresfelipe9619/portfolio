import path from 'path';
import { existsSync, readFileSync } from 'node:fs';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react-swc';
import { defineConfig } from 'vitest/config';
import type { Plugin } from 'vite';
import { sentryVitePlugin } from '@sentry/vite-plugin';

/**
 * `vite preview` serves the build the way Vercel does: each prerendered page
 * from its own dist/<path>/index.html, and 404.html (with a 404) for anything
 * else. Left to itself, preview answers every URL with dist/index.html, the
 * English home page, so the e2e suite would never see the pages visitors
 * actually get, nor test their hydration.
 */
const servePrerenderedPages = (): Plugin => ({
  name: 'serve-prerendered-pages',
  configurePreviewServer(server) {
    const dist = path.resolve(__dirname, 'dist');
    server.middlewares.use((req, res, next) => {
      const url = new URL(req.url ?? '/', 'http://preview');
      if (path.extname(url.pathname)) return next();
      const page = path.join(dist, url.pathname, 'index.html');
      if (existsSync(page)) {
        req.url = path.posix.join(url.pathname, 'index.html') + url.search;
        return next();
      }
      res.statusCode = 404;
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.end(readFileSync(path.join(dist, '404.html')));
    });
  },
});

// https://vite.dev/config/
// `isSsrBuild` is the build-time prerender's bundle (src/entry-server.tsx):
// it runs once in Node and is thrown away, so it gets no chunking and its
// source maps never go to Sentry.
export default defineConfig(({ isSsrBuild }) => ({
  build: {
    // 'hidden' still emits maps (so Sentry can symbolicate stack traces like a
    // grown-up) but omits the //# sourceMappingURL comment, so browsers never go
    // looking for them. The plugin below then deletes them after upload, which
    // means our source stays ours instead of being a curl away.
    sourcemap: isSsrBuild ? false : 'hidden',
    rollupOptions: isSsrBuild
      ? {}
      : {
          output: {
            // A manual chunk takes its entries' dependencies with it, so naming
            // @sentry/react "sentry" also filed Session Replay (~120 kB before
            // compression) under it: a chunk every visitor downloads, for code
            // that only runs after consent. Naming Replay as its own chunk keeps
            // it out. Nothing imports it statically (see enableSessionReplay),
            // so it downloads when a visitor says yes.
            manualChunks: {
              react: ['react', 'react-dom', 'react-router-dom'],
              sentry: ['@sentry/react'],
              'sentry-replay': ['@sentry-internal/replay'],
              motion: ['motion'],
              i18n: ['i18next', 'react-i18next'],
            },
          },
        },
  },
  plugins: [
    servePrerenderedPages(),
    react(),
    tailwindcss(),
    !isSsrBuild &&
      sentryVitePlugin({
        org: process.env.SENTRY_ORG,
        project: process.env.SENTRY_PROJECT,
        authToken: process.env.SENTRY_AUTH_TOKEN,
        sourcemaps: {
          filesToDeleteAfterUpload: ['./dist/**/*.map'],
        },
      }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    // e2e/ belongs to Playwright, which has its own runner and a real browser.
    exclude: ['node_modules/**', 'dist/**', 'e2e/**'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: [
        'src/pages/**/*.tsx',
        'src/components/**/*.tsx',
        'src/hooks/**/*.{ts,tsx}',
        'src/lib/**/*.{ts,tsx}',
      ],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/test/**'],
      // A ratchet, not a trophy: set just under what the suite achieves today,
      // so coverage can only go up. Raise these numbers as tests land; never
      // lower them to make a red build green. Keep about a point of headroom:
      // lazy chunks land a little earlier or later from run to run, and floors
      // set right at the measured numbers once failed CI by a fraction of one.
      //
      // The headline number is dragged down by src/components/magicui, which is
      // vendored canvas/WebGL animation code that jsdom cannot meaningfully
      // execute — testing it here would buy confidence that isn't real. Those
      // components are covered by the Playwright suite instead, where an actual
      // browser runs them. First-party code sits around 63%.
      thresholds: {
        statements: 40,
        branches: 37,
        functions: 42,
        lines: 40,
      },
    },
  },
}));
