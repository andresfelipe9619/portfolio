import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MoveLeft, Calendar, Globe, Building2, QuoteIcon } from 'lucide-react';
import BlurFade from '@/components/magicui/blur-fade';
import { Badge } from '@/components/ui/badge';
import { Particles } from '@/components/magicui/particles';
import { useTranslation } from 'react-i18next';
import { Seo } from '@/components/seo';
import { usePageLanguage } from '@/hooks/use-page-language';
import { caseStudyJsonLd } from '@/lib/structured-data';
import { TIMELINE_DATA } from '@/data/timeline';
import { localizedTestimonial } from '@/lib/timeline';

/** The parts of a case study that read differently in each language. */
type CaseStudyCopy = {
  title?: string;
  kind?: string;
  area?: string;
  country?: string;
  summary?: string;
  description?: string;
  service?: string;
  objectives?: string[];
  achievements?: string[];
  challenges?: string[];
  solutions?: string[];
};

export default function CaseStudy() {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();
  const language = usePageLanguage();

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Find exact metadata from timeline
  const original = Object.values(TIMELINE_DATA.timeline)
    .flat()
    .find((item) => item.caseStudyId === id);

  // A translated case study replaces the English text field by field; a
  // missing translation comes back as the key itself, and English stays.
  const translated: unknown = original
    ? t(`caseStudies.${id}`, { returnObjects: true })
    : undefined;
  const copy: CaseStudyCopy =
    translated && typeof translated === 'object' && !Array.isArray(translated)
      ? (translated as CaseStudyCopy)
      : {};
  const quote = original
    ? localizedTestimonial(original, t, language)
    : { translated: false };
  const project = original
    ? { ...original, ...copy, testimonial: quote.text }
    : undefined;
  const backLabel = t('caseStudyPage.back');
  const challengeLabel = t('caseStudyPage.challenge');
  const solutionLabel = t('caseStudyPage.solution');

  // Lead with the service: "Web App & CMS for Sentir Creativo: case study".
  const [client, ...service] = (original?.title ?? '').split(' - ');
  const seoTitle = project
    ? t('seo.caseStudy.title', {
        service: copy.service ?? (service.join(' - ') || project.kind),
        client: project.client ?? client,
      })
    : t('seo.caseStudy.fallbackTitle');

  return (
    <div className="relative min-h-screen bg-gray-950 text-white font-sans overflow-hidden">
      <Particles
        className="absolute inset-0 z-0 opacity-40 mix-blend-screen"
        quantity={60}
        ease={80}
        color="#ffffff"
        refresh
      />

      <Seo
        title={seoTitle}
        // The page's own summary runs past what a search result shows, so
        // the snippet has a short one of its own.
        description={
          project ? t(`seo.caseStudy.descriptions.${id}`) : undefined
        }
        path={`/case-studies/${id ?? ''}`}
        ogType="article"
        jsonLd={project ? [caseStudyJsonLd(project, seoTitle, language)] : []}
        // An unknown case-study id renders the "not found" state; don't let
        // search engines index that under whatever URL someone typed.
        noIndex={!project}
      />

      {/* A real link, not history.back(): someone who lands here from a
          search result has no history on this site to go back to. */}
      <div className="fixed top-24 left-4 md:left-8 z-40">
        <Link
          to="/projects"
          className="flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-black/40 backdrop-blur-md text-white/70 hover:text-white hover:bg-black/60 transition-all group"
        >
          <MoveLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-medium">{backLabel}</span>
        </Link>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-6 py-24">
        {!project ? (
          <div className="text-center py-32">
            <h2 className="text-3xl font-bold mb-4">
              {t('caseStudyPage.notFoundTitle')}
            </h2>
            <p className="text-white/60 mb-8">
              {t('caseStudyPage.notFoundBody', { id })}
            </p>
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-full bg-white px-6 py-2 text-sm font-medium text-gray-950 hover:bg-white/90"
            >
              {t('caseStudyPage.returnHome')}
            </Link>
          </div>
        ) : (
          <>
            {/* HERO SECTION */}
            <BlurFade delay={0.1}>
              <header className="mb-16">
                <div className="flex items-center gap-3 mb-6">
                  {project.kind && (
                    <Badge
                      variant="secondary"
                      className="bg-blue-500/20 text-blue-300 border-none px-3 py-1"
                    >
                      {project.kind}
                    </Badge>
                  )}
                  {project.area && (
                    <span className="text-sm text-white/50 tracking-wider font-medium uppercase">
                      {project.area}
                    </span>
                  )}
                </div>

                <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight mb-8 leading-tight">
                  {project.title}
                </h1>

                <div className="flex flex-wrap gap-4 md:gap-8 items-center text-white/60 text-sm md:text-base mb-10 pb-10 border-b border-white/10">
                  {project.client && (
                    <div className="flex items-center gap-2">
                      <Building2 className="w-5 h-5 text-emerald-400" />
                      <span>{project.client}</span>
                    </div>
                  )}
                  {project.country && (
                    <div className="flex items-center gap-2">
                      <Globe className="w-5 h-5 text-blue-400" />
                      <span>
                        {project.country} {project.flag}
                      </span>
                    </div>
                  )}
                  {project.date && (
                    <div className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-purple-400" />
                      <span>{project.date}</span>
                    </div>
                  )}
                </div>

                {project.stack && project.stack.length > 0 && (
                  <div className="mb-12">
                    <h3 className="text-sm text-white/40 uppercase tracking-widest font-semibold mb-4">
                      {t('caseStudyPage.stack')}
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {project.stack.map((tech) => (
                        <Badge
                          key={tech}
                          className="bg-white/5 hover:bg-white/10 text-white/80 border-white/10 px-3 py-1.5 rounded-md"
                        >
                          {tech}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </header>
            </BlurFade>

            {/* DYNAMIC CONTENT STRUCTURE from timeline.ts */}
            <div className="mt-16 space-y-12 sm:space-y-16">
              {/* DESCRIPTION & SUMMARY */}
              {(project.description || project.summary) && (
                <BlurFade delay={0.2} inView>
                  <section>
                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white/90 mb-6 pb-4 border-b border-white/10">
                      {t('caseStudyPage.description')}
                    </h2>
                    <div className="space-y-4 text-white/80 leading-relaxed text-lg">
                      {project.summary && <p>{project.summary}</p>}
                      {project.description &&
                        project.description !== project.summary && (
                          <p>{project.description}</p>
                        )}
                    </div>
                  </section>
                </BlurFade>
              )}

              {/* OBJECTIVES */}
              {project.objectives && project.objectives.length > 0 && (
                <BlurFade delay={0.25} inView>
                  <section>
                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white/90 mb-6 pb-4 border-b border-white/10">
                      {t('caseStudyPage.objectives')}
                    </h2>
                    <ul className="list-disc pl-5 space-y-3 text-white/80 leading-relaxed text-lg">
                      {project.objectives.map((obj, i) => (
                        <li key={i}>{obj}</li>
                      ))}
                    </ul>
                  </section>
                </BlurFade>
              )}

              {/* ACHIEVEMENTS */}
              {project.achievements && project.achievements.length > 0 && (
                <BlurFade delay={0.3} inView>
                  <section>
                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white/90 mb-6 pb-4 border-b border-white/10">
                      {t('caseStudyPage.achievements')}
                    </h2>
                    <ul className="list-disc pl-5 space-y-3 text-white/80 leading-relaxed text-lg">
                      {project.achievements.map((ach, i) => (
                        <li key={i}>{ach}</li>
                      ))}
                    </ul>
                  </section>
                </BlurFade>
              )}

              {/* CHALLENGES & SOLUTIONS */}
              {((project.challenges && project.challenges.length > 0) ||
                (project.solutions && project.solutions.length > 0)) && (
                <BlurFade delay={0.35} inView>
                  <section>
                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white/90 mb-6 pb-4 border-b border-white/10">
                      {t('caseStudyPage.challenges')}
                    </h2>
                    <div className="space-y-6 text-white/80 leading-relaxed text-lg">
                      {project.challenges?.map((challenge, i) => (
                        <div key={`c-${i}`}>
                          <p className="font-semibold text-white/95 mb-2">
                            {challengeLabel}{' '}
                            <span className="font-normal text-white/80">
                              {challenge}
                            </span>
                          </p>
                          {project.solutions && project.solutions[i] && (
                            <ul className="list-[circle] pl-8 mt-2 space-y-1 text-white/60">
                              <li>
                                <strong>{solutionLabel}</strong>{' '}
                                {project.solutions[i]}
                              </li>
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>
                </BlurFade>
              )}

              {/* TESTIMONIAL */}
              {project.testimonial && (
                <BlurFade delay={0.4} inView>
                  <div className="relative my-16 py-8 md:py-12 pl-8 sm:pl-16 pr-6 md:pr-10 border-l-4 border-blue-500 bg-gradient-to-r from-blue-500/10 to-transparent rounded-r-3xl shadow-lg">
                    <QuoteIcon className="absolute top-8 left-4 sm:left-6 md:left-8 w-10 h-10 text-blue-500/20 -translate-x-1/2 -translate-y-1/2 rotate-180" />
                    <blockquote className="text-lg sm:text-2xl font-medium italic text-white/90 leading-relaxed relative z-10 m-0 border-none p-0">
                      “
                      {project.testimonial
                        .replace(/^["“”]/, '')
                        .replace(/["“”]$/, '')}
                      ”
                    </blockquote>
                    {quote.translated && (
                      <p className="mt-4 text-sm text-white/50">
                        {t('projectDialog.translatedQuote')}
                      </p>
                    )}
                  </div>
                </BlurFade>
              )}
            </div>

            <div className="mt-24 pt-12 border-t border-white/10 flex justify-center">
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black px-8 py-3 font-medium text-white transition-colors hover:bg-white/10"
              >
                <MoveLeft className="h-4 w-4" />
                {t('caseStudyPage.backToProjects')}
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
