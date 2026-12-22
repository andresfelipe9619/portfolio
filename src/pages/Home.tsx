import { ShimmerButton } from '@/components/magicui/shimmer-button';
import { TypingAnimation } from '@/components/magicui/typing-animation';
import { Highlighter } from '@/components/magicui/highlighter.tsx';
import { useEffect, useState, Suspense, lazy } from 'react';
import BlurFade from '@/components/magicui/blur-fade.tsx';
import { RainbowButton } from '@/components/magicui/rainbow-button.tsx';
import { logEvent } from '@/lib/ga';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useIsClient } from '@/hooks/use-is-client';
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { Seo } from '@/components/seo';
import { usePageLanguage } from '@/hooks/use-page-language';
import { personJsonLd, websiteJsonLd } from '@/lib/structured-data';
import { useDecorativeEffects } from '@/hooks/use-decorative-effects';
import { scrollToSection } from '@/lib/scroll';
import { FeaturedProjects } from '@/sections/featured-projects';

const Footer = lazy(() =>
  import('@/sections/footer.tsx').then((m) => ({ default: m.Footer })),
);
const FunnyVirusScanDialog = lazy(
  () => import('@/components/virus-scan-dialog.tsx'),
);
const Particles = lazy(() =>
  import('@/components/magicui/particles').then((m) => ({
    default: m.Particles,
  })),
);
const ClientMarqueeSection = lazy(() =>
  import('@/sections/client-marquee').then((m) => ({
    default: m.ClientMarqueeSection,
  })),
);
const Beliefs = lazy(() =>
  import('@/sections/beliefs').then((m) => ({ default: m.Beliefs })),
);
const AboutOrigin = lazy(() =>
  import('@/sections/about-origin').then((m) => ({ default: m.AboutOrigin })),
);
const ExperienceRoulette = lazy(() => import('@/sections/experience-roulette'));

/** TypingAnimation brings its own size and 5rem line height; the hero sets both. */
const HERO_TYPE =
  'text-4xl font-semibold leading-[1.1] sm:text-6xl md:text-7xl';

/** Milliseconds per character when the hero types. */
const TYPE_MS = 60;

/**
 * Sections below the hero skip style, layout and paint until they near the
 * viewport. They stay in the DOM for search engines and find-in-page, but they
 * no longer cost a phone's CPU while it's still trying to show the headline.
 */
const OFFSCREEN =
  '[content-visibility:auto] [contain-intrinsic-size:auto_800px]';

/**
 * The hero's words and buttons. Its own component on purpose: whether the
 * intro animates is only known in the browser (a returning visitor, or one who
 * prefers reduced motion), so it's settled one render after hydration. Kept
 * in here, that render touches the hero alone; in Home it reached the lazy
 * sections still hydrating below, and React threw their HTML away.
 */
function HeroCopy({
  heroStats,
  onSeeWork,
  onAbout,
}: {
  heroStats: Array<{ value: string; label: string }>;
  onSeeWork: () => void;
  onAbout: () => void;
}) {
  const { t } = useTranslation();
  const isClient = useIsClient();
  const hasSeenHero =
    isClient && sessionStorage.getItem('hasSeenHero') === 'true';
  const prefersReducedMotion = usePrefersReducedMotion();
  const skipAnimation = hasSeenHero || prefersReducedMotion;

  const line1 = t('hero.line1');
  const line2 = t('hero.line2');
  const punch = t('hero.punch');

  // The first line is there from the first frame: it's the largest thing on
  // the page, so when it appears is when the page feels loaded. The rest types
  // out as setup and punchline in about a second and a half.
  const setupAt = 250;
  const punchlineAt = setupAt + line2.length * TYPE_MS + 150;
  const introDoneAt = punchlineAt + punch.length * TYPE_MS + 250;

  useEffect(() => {
    if (skipAnimation) return;
    const timer = setTimeout(
      () => sessionStorage.setItem('hasSeenHero', 'true'),
      introDoneAt,
    );
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fade = (ms: number) =>
    skipAnimation ? 0.1 : (introDoneAt + ms) / 1000;

  return (
    <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center px-6 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-blue-300/80">
        {t('hero.eyebrow')}
      </p>
      <h1 className="mt-6 tracking-tight">
        {/* Screen readers get the sentence once, not letter by letter. */}
        <span className="sr-only">{`${line1} ${line2} ${punch}`}</span>
        <span aria-hidden className="block">
          <TypingAnimation disabled as="span" className={`block ${HERO_TYPE}`}>
            {line1}
          </TypingAnimation>
          {/* The typed line and an invisible copy of the finished one share
              one grid cell, so the hero is as tall as the finished line from
              the first frame, in every language and width, and nothing below
              it moves while the line types out and wraps. */}
          <span className={`mt-2 grid ${HERO_TYPE}`}>
            <span className="invisible col-start-1 row-start-1">
              {`${line2} ${punch}`}
            </span>
            <span className="col-start-1 row-start-1">
              <TypingAnimation
                as="span"
                disabled={skipAnimation}
                delay={skipAnimation ? 0 : setupAt}
                duration={TYPE_MS}
                className={HERO_TYPE}
              >
                {line2}
              </TypingAnimation>{' '}
              <Highlighter
                iterations={3}
                action={'underline'}
                inView={true}
                delay={skipAnimation ? 0 : introDoneAt}
              >
                <TypingAnimation
                  as="span"
                  disabled={skipAnimation}
                  delay={skipAnimation ? 0 : punchlineAt}
                  duration={TYPE_MS}
                  className={HERO_TYPE}
                >
                  {punch}
                </TypingAnimation>
              </Highlighter>
            </span>
          </span>
        </span>
      </h1>
      <BlurFade delay={fade(100)} inView>
        <p className="mx-auto mt-8 max-w-2xl text-balance text-white/75 md:text-lg">
          {t('hero.sub')}
        </p>
      </BlurFade>
      <BlurFade delay={fade(250)} inView>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <RainbowButton asChild className="rounded-full px-6 py-3">
            <Link to="/projects" onClick={onSeeWork}>
              {t('hero.ctaPrimary')}
            </Link>
          </RainbowButton>
          <ShimmerButton className="rounded-full px-6 py-3" onClick={onAbout}>
            {t('hero.ctaSecondary')}
          </ShimmerButton>
        </div>
      </BlurFade>
      <BlurFade delay={fade(400)} inView>
        <dl className="mx-auto mt-12 grid max-w-3xl grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
          {heroStats.map((stat) => (
            <div
              key={stat.label}
              className="flex min-w-0 flex-col-reverse justify-end"
            >
              <dt className="text-balance text-xs uppercase tracking-wider text-white/50">
                {stat.label}
              </dt>
              <dd className="text-2xl font-semibold text-white sm:text-3xl">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </BlurFade>
    </div>
  );
}

/**
 * Who I am → the projects I'd show first → how I think about software →
 * every project on the map → the teams → more about me → where to go next.
 */
export default function Home() {
  const { t } = useTranslation();
  const language = usePageLanguage();

  const decor = useDecorativeEffects();

  // A link from another page, like "/#about", changes the route without the
  // browser's own jump to the anchor, so the page does it once it's there.
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const id = decodeURIComponent(hash.slice(1));
    const timer = setTimeout(() => scrollToSection(id));
    return () => clearTimeout(timer);
  }, [hash]);

  const [showVirusScan, setShowVirusScan] = useState(false);
  const HERO_STATS = t('heroStats', { returnObjects: true }) as
    | Array<{ value: string; label: string }>
    | string;
  const heroStats = Array.isArray(HERO_STATS) ? HERO_STATS : [];

  function handleSeeWorkClick(where: string) {
    logEvent('Navigation', 'See my work', where);
  }

  function handleAboutClick() {
    scrollToSection('about');
  }

  function handleResumeDownloadClick() {
    logEvent('Resume', 'Pre-Download', 'Resume Download Button Click');
    setShowVirusScan(true);
  }

  return (
    <>
      <Seo
        title={t('seo.home.title')}
        description={t('seo.home.description')}
        path="/"
        ogType="profile"
        jsonLd={[websiteJsonLd(t, language), personJsonLd(t)]}
      />
      <main className="relative flex flex-col min-h-[100dvh] overflow-hidden bg-gray-950 text-white">
        <Suspense fallback={null}>
          <FunnyVirusScanDialog
            open={showVirusScan}
            onOpenChange={setShowVirusScan}
          />
        </Suspense>

        {/* 1. Who I am and what I build */}
        <section
          id="hero"
          className="relative overflow-hidden pb-20 pt-20 sm:pt-28"
        >
          {decor.particles && (
            <Suspense fallback={null}>
              <Particles
                className="absolute inset-0 z-0"
                quantity={80}
                ease={80}
                color={'#fff'}
                refresh
              />
            </Suspense>
          )}
          <HeroCopy
            heroStats={heroStats}
            onSeeWork={() => handleSeeWorkClick('Hero')}
            onAbout={handleAboutClick}
          />
        </section>

        {/* 2. The projects I'd show first, told in full. Rendered eagerly
            so the page has its main content before anything lazy arrives. */}
        <FeaturedProjects />

        {/* 3. How I think about software */}
        <div className={OFFSCREEN}>
          <Suspense fallback={<div className="h-[400px]" />}>
            <Beliefs />
          </Suspense>
        </div>

        {/* 4. The breadth behind the featured projects: every project on
            the globe, each one opening its story. */}
        <div>
          {/* Same height as the loaded section (measured: 940 px on a phone,
              840 on desktop), so nothing below jumps when it arrives. */}
          <Suspense fallback={<div className="h-[940px] md:h-[840px]" />}>
            <ExperienceRoulette />
          </Suspense>
        </div>

        {/* 5. Teams I've worked with */}
        <BlurFade delay={0.25} inView className={OFFSCREEN}>
          <Suspense fallback={<div className="h-[200px]" />}>
            <ClientMarqueeSection />
          </Suspense>
        </BlurFade>

        {/* 6. About me */}
        <div className={OFFSCREEN}>
          <Suspense fallback={<div className="h-[600px]" />}>
            <AboutOrigin onResumeClick={handleResumeDownloadClick} />
          </Suspense>
        </div>

        {/* 7. Where to go next */}
        <section
          id="next"
          aria-labelledby="next-title"
          className="mx-auto w-full max-w-4xl px-6 py-24 text-center"
        >
          <h2
            id="next-title"
            className="text-balance text-3xl font-semibold sm:text-4xl"
          >
            {t('finalCta.title')}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-pretty text-white/70">
            {t('finalCta.subtitle')}
          </p>
          <div className="mt-8 flex justify-center">
            <RainbowButton asChild className="rounded-full px-6 py-3">
              <Link
                to="/projects"
                onClick={() => handleSeeWorkClick('Final section')}
              >
                {t('finalCta.primary')}
              </Link>
            </RainbowButton>
          </div>
          <p className="mt-10 text-sm text-white/70">
            {t('finalCta.secondaryLead')}{' '}
            <Link
              to="/contact"
              className="font-medium text-blue-300 underline-offset-4 hover:underline"
            >
              {t('finalCta.secondary')} →
            </Link>
          </p>
        </section>

        <Suspense fallback={<div className="h-[200px]" />}>
          <Footer />
        </Suspense>
      </main>
    </>
  );
}
