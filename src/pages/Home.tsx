import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { ShimmerButton } from '@/components/magicui/shimmer-button';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Quote as QuoteIcon } from 'lucide-react';
import { TypingAnimation } from '@/components/magicui/typing-animation';
import { Highlighter } from '@/components/magicui/highlighter.tsx';
import { useEffect, useState, useMemo, Suspense, lazy } from 'react';
import BlurFade from '@/components/magicui/blur-fade.tsx';
import { RainbowButton } from '@/components/magicui/rainbow-button.tsx';
import { logEvent, logKeyEvent } from '@/lib/ga';
import { Link, useLocation } from 'react-router-dom';
import { TESTIMONIALS, TIMELINE_DATA, type Testimonial } from '@/data/timeline';
import { flattenTimeline, type FlattenedItem } from '@/lib/timeline';
import { Marquee } from '@/components/magicui/marquee';
import { useTranslation } from 'react-i18next';
import { useIsClient } from '@/hooks/use-is-client';
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { Seo } from '@/components/seo';
import { usePageLanguage } from '@/hooks/use-page-language';
import {
  faqJsonLd,
  personJsonLd,
  professionalServiceJsonLd,
  websiteJsonLd,
} from '@/lib/structured-data';
import { useDecorativeEffects } from '@/hooks/use-decorative-effects';
import { showEasterEggToast } from '@/hooks/use-easter-egg';
import { BOOKING_LINK_PROPS } from '@/data/consulting';
import { scrollToSection } from '@/lib/scroll';
import { SituationPaths } from '@/sections/situation-paths';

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
const OfferLadder = lazy(() =>
  import('@/sections/offer-ladder').then((m) => ({ default: m.OfferLadder })),
);
const Process = lazy(() =>
  import('@/sections/process').then((m) => ({ default: m.Process })),
);
const JudgmentStories = lazy(() =>
  import('@/sections/judgment-stories').then((m) => ({
    default: m.JudgmentStories,
  })),
);
const AboutOrigin = lazy(() =>
  import('@/sections/about-origin').then((m) => ({ default: m.AboutOrigin })),
);
const ProjectDialog = lazy(() => import('@/components/project-dialog'));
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
  onBook,
  onSeeOffers,
}: {
  heroStats: Array<{ value: string; label: string }>;
  onBook: () => void;
  onSeeOffers: () => void;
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
          <span className={`mt-2 block min-h-[1.1em] ${HERO_TYPE}`}>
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
      </h1>
      <BlurFade delay={fade(100)} inView>
        <p className="mx-auto mt-8 max-w-2xl text-balance text-white/75 md:text-lg">
          {t('hero.sub')}
        </p>
      </BlurFade>
      <BlurFade delay={fade(250)} inView>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <RainbowButton asChild className="rounded-full px-6 py-3">
            <a {...BOOKING_LINK_PROPS} onClick={onBook}>
              {t('hero.ctaPrimary')}
            </a>
          </RainbowButton>
          <ShimmerButton
            className="rounded-full px-6 py-3"
            onClick={onSeeOffers}
          >
            {t('hero.ctaSecondary')}
          </ShimmerButton>
        </div>
        <p className="mx-auto mt-4 max-w-md text-balance text-xs text-white/55">
          {t('hero.ctaMicro')}
        </p>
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
 * The page follows the message sequence (landing-kb: message-sequence):
 * the visitor's problem → three ways in → what I believe → offers → process
 * → proof → who I am → questions → the same next step again.
 */
export default function Home() {
  const { t } = useTranslation();
  const language = usePageLanguage();

  const decor = useDecorativeEffects();

  // A link from another page, like "/#offers", changes the route without the
  // browser's own jump to the anchor, so the page does it once it's there.
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const id = decodeURIComponent(hash.slice(1));
    const timer = setTimeout(() => scrollToSection(id));
    return () => clearTimeout(timer);
  }, [hash]);

  const [showVirusScan, setShowVirusScan] = useState(false);
  const [showProjectDialog, setShowProjectDialog] = useState(false);
  const [selectedProject, setSelectedProject] = useState<FlattenedItem | null>(
    null,
  );
  const items = useMemo<FlattenedItem[]>(
    () => flattenTimeline(TIMELINE_DATA.timeline),
    [],
  );

  const FAQ_ITEMS = t('faq', { returnObjects: true }) as
    | Array<{ id?: string; question: string; answer: string }>
    | string;
  const typedFaqItems = Array.isArray(FAQ_ITEMS) ? FAQ_ITEMS : [];
  const half = Math.ceil(typedFaqItems.length / 2);
  const HERO_STATS = t('heroStats', { returnObjects: true }) as
    | Array<{ value: string; label: string }>
    | string;
  const heroStats = Array.isArray(HERO_STATS) ? HERO_STATS : [];

  // Every "book" button is a plain link to the calendar (new tab). No confetti
  // delay: jokes never stand between a visitor and the thing they asked for.
  function handleBookClick(where: string) {
    logEvent('Contact', 'Intent', where);
    logKeyEvent('book_call', { location: where });
  }

  // The button does the scrolling; the joke rides along as a toast.
  function handleSeeOffersClick() {
    scrollToSection('offers');
    showEasterEggToast(
      'explore-universe',
      t('exploreToast.title'),
      t('exploreToast.description'),
    );
  }

  function handleResumeDownloadClick() {
    logEvent('Resume', 'Pre-Download', 'Resume Download Button Click');
    setShowVirusScan(true);
  }

  const handleTestimonialClick = (testimonial: Testimonial) => {
    const project = items.find(
      (item) => item.testimonial === testimonial.quote,
    );
    if (project) {
      setSelectedProject(project);
      setShowProjectDialog(true);
    }
  };

  return (
    <>
      <Seo
        title={t('seo.home.title')}
        description={t('seo.home.description')}
        path="/"
        ogType="profile"
        jsonLd={[
          websiteJsonLd(t, language),
          personJsonLd(t),
          professionalServiceJsonLd(t, language),
          faqJsonLd(typedFaqItems),
        ]}
      />
      <main className="relative flex flex-col min-h-[100dvh] overflow-hidden bg-gray-950 text-white">
        <Suspense fallback={null}>
          <FunnyVirusScanDialog
            open={showVirusScan}
            onOpenChange={setShowVirusScan}
          />
        </Suspense>
        <Suspense fallback={null}>
          <ProjectDialog
            open={showProjectDialog}
            onOpenChange={setShowProjectDialog}
            project={selectedProject}
          />
        </Suspense>

        {/* 1. The visitor's problem (landing-kb: lead-with-problem-mirror) */}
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
            onBook={() => handleBookClick('Hero')}
            onSeeOffers={handleSeeOffersClick}
          />
        </section>

        {/* 2. Three ways in (landing-kb: homepage-welcome-video-and-paths) */}
        <SituationPaths />

        {/* 3. Beliefs (landing-kb: brand-personality-from-beliefs) */}
        <div className={OFFSCREEN}>
          <Suspense fallback={<div className="h-[400px]" />}>
            <Beliefs />
          </Suspense>
        </div>

        {/* 4. Offers — rendered eagerly so the hero's "see how it works" and
            the path buttons always have somewhere to scroll to. */}
        <Suspense fallback={<div id="offers" className="h-[800px]" />}>
          <OfferLadder />
        </Suspense>

        {/* 5. Process (landing-kb: name-your-process) */}
        <div className={OFFSCREEN}>
          <Suspense fallback={<div className="h-[600px]" />}>
            <Process />
          </Suspense>
        </div>

        {/* 6. Proof (landing-kb: credibility-show-judgment) */}
        <div className={OFFSCREEN}>
          <Suspense fallback={<div className="h-[800px]" />}>
            <JudgmentStories />
          </Suspense>
        </div>

        {/* 6b. The breadth behind the stories: every project on the globe,
            each one opening its story. Proof, so it sits after the stories
            rather than competing with the hero. */}
        <div>
          {/* Same height as the loaded section (measured: 940 px on a phone,
              840 on desktop), so nothing below jumps when it arrives. */}
          <Suspense fallback={<div className="h-[940px] md:h-[840px]" />}>
            <ExperienceRoulette />
          </Suspense>
        </div>

        {/* 7. Logos and what clients say */}
        <BlurFade delay={0.25} inView className={OFFSCREEN}>
          <Suspense fallback={<div className="h-[200px]" />}>
            <ClientMarqueeSection />
          </Suspense>
        </BlurFade>

        <BlurFade delay={0.25} inView className={OFFSCREEN}>
          <section id="testimonials" className="bg-gray-950 text-white py-16">
            <div className="mx-auto max-w-6xl px-6">
              <h2 className="text-xl font-semibold">{t('testimonialTitle')}</h2>
              <Marquee pauseOnHover className="mt-6">
                {TESTIMONIALS.map((testimonial, i) => (
                  <Card
                    key={i}
                    // A clickable card has to be reachable without a mouse.
                    role="button"
                    tabIndex={0}
                    className="mx-4 w-80 border-white/10 bg-white/5 hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-white/60"
                    onClick={() => handleTestimonialClick(testimonial)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        handleTestimonialClick(testimonial);
                      }
                    }}
                  >
                    <CardContent className="flex h-full flex-col justify-between p-6">
                      <QuoteIcon className="h-5 w-5 text-blue-300" />
                      <p className="mt-4 text-sm leading-relaxed text-white/80">
                        {testimonial.quote}
                      </p>
                      <div className="mt-6 flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback className="bg-white/10">
                            {testimonial.flag ||
                              testimonial.client.substring(0, 2)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <span className="text-sm font-medium">
                            {testimonial.client}
                          </span>
                          {testimonial.country && (
                            <span className="text-xs text-white/60">
                              {testimonial.country}
                            </span>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </Marquee>
            </div>
          </section>
        </BlurFade>

        {/* 8. About and origin (landing-kb: origin-story-why-different) */}
        <div className={OFFSCREEN}>
          <Suspense fallback={<div className="h-[600px]" />}>
            <AboutOrigin onResumeClick={handleResumeDownloadClick} />
          </Suspense>
        </div>

        {/* 9. Objections */}
        <BlurFade delay={0.25} inView className={OFFSCREEN}>
          <section id="faq" className="bg-gray-950 text-white py-12">
            <div className="mx-auto max-w-6xl px-6">
              <h2 className="text-2xl font-semibold">{t('faqTitle')}</h2>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 md:gap-8">
                {[typedFaqItems.slice(0, half), typedFaqItems.slice(half)].map(
                  (column, col) => (
                    <Accordion
                      key={col}
                      type="single"
                      collapsible
                      className="w-full"
                    >
                      {column.map((item, idx) => (
                        <AccordionItem
                          key={item.id ?? idx}
                          value={item.id ?? `item-${col}-${idx}`}
                        >
                          <AccordionTrigger>{item.question}</AccordionTrigger>
                          {/* Mounted while closed (Radix marks it hidden), so
                              the answers are in the prerendered HTML that the
                              FAQPage structured data describes. */}
                          <AccordionContent forceMount>
                            {item.answer}
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  ),
                )}
              </div>
            </div>
          </section>
        </BlurFade>

        {/* 10. The same next step, plus a path for the not-ready-yet
            (landing-kb: cta-say-what-happens-next, lead-magnet-nurture-system) */}
        <section
          id="ready"
          aria-labelledby="ready-title"
          className="mx-auto w-full max-w-4xl px-6 py-24 text-center"
        >
          <h2
            id="ready-title"
            className="text-balance text-3xl font-semibold sm:text-4xl"
          >
            {t('finalCta.title')}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-pretty text-white/70">
            {t('finalCta.subtitle')}
          </p>
          <div className="mt-8 flex justify-center">
            <RainbowButton asChild className="rounded-full px-6 py-3">
              <a
                {...BOOKING_LINK_PROPS}
                onClick={() => handleBookClick('Final CTA')}
              >
                {t('finalCta.primary')}
              </a>
            </RainbowButton>
          </div>
          <p className="mt-3 text-xs text-white/55">{t('finalCta.micro')}</p>
          <p className="mt-10 text-sm text-white/70">
            {t('finalCta.secondaryLead')}{' '}
            <Link
              to="/checklist"
              onClick={() => logEvent('Checklist', 'Open', 'Final CTA')}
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
