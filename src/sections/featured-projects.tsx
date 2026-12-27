import { useTranslation } from 'react-i18next';
import { Quote } from 'lucide-react';
import { FEATURED } from '@/data/featured';
import { useTimelineItems } from '@/hooks/use-timeline-items';
import { SectionHeading } from '@/components/section-heading';
import { Badge } from '@/components/ui/badge';

/**
 * A few projects told in full: the problem, what I did, what I chose not to
 * do, and what changed. Period, role and stack come from the timeline entry,
 * so they can't drift from it, and a client's own published words sit next
 * to the project when they exist; nothing here is paraphrased into a quote,
 * and a translated quote says that it is one.
 */
export function FeaturedProjects() {
  const { t, i18n } = useTranslation();
  // Country names come from the browser, already translated.
  const regionName = new Intl.DisplayNames([i18n.language || 'en'], {
    type: 'region',
  });
  const entries = useTimelineItems();

  return (
    <section
      id="featured"
      aria-labelledby="featured-title"
      className="mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-20"
    >
      <SectionHeading
        id="featured-title"
        kicker={t('stories.kicker')}
        title={t('stories.title')}
        subtitle={t('stories.subtitle')}
      />

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        {FEATURED.map(({ id, client, region, flag }) => {
          const entry = entries.find((item) => item.client === client);
          const when = entry?.period ?? entry?.date ?? entry?.year;
          const quote = entry?.testimonial ?? entry?.review;
          return (
            <article
              key={id}
              aria-labelledby={`featured-${id}`}
              className="flex flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-8"
            >
              <p className="text-xs uppercase tracking-wider text-white/50">
                <span aria-hidden>{flag}</span> {client} ·{' '}
                {regionName.of(region)}
                {when && <> · {when}</>}
              </p>
              <h3
                id={`featured-${id}`}
                className="mt-3 text-balance text-xl font-semibold sm:text-2xl"
              >
                {t(`stories.items.${id}.hook`)}
              </h3>
              <dl className="mt-5 space-y-4 text-sm">
                {(['problem', 'decision', 'against', 'result'] as const).map(
                  (part) => (
                    <div key={part}>
                      <dt
                        className={
                          part === 'against'
                            ? 'font-medium text-rose-200/90'
                            : 'font-medium text-blue-200'
                        }
                      >
                        {t(`stories.labels.${part}`)}
                      </dt>
                      <dd className="mt-1 leading-relaxed text-white/80">
                        {t(
                          `stories.items.${id}.${part === 'problem' ? 'context' : part}`,
                        )}
                      </dd>
                    </div>
                  ),
                )}
                {entry?.stack && entry.stack.length > 0 && (
                  <div>
                    <dt className="font-medium text-blue-200">
                      {t('projectDialog.stack')}
                    </dt>
                    <dd className="mt-2 flex flex-wrap gap-1.5">
                      {entry.stack.map((tech) => (
                        <Badge
                          key={tech}
                          variant="secondary"
                          className="font-normal"
                        >
                          {tech}
                        </Badge>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>
              {quote && (
                <blockquote className="mt-6 border-l-2 border-blue-300/40 pl-4 text-sm italic text-white/70">
                  <Quote
                    className="mb-2 h-4 w-4 text-blue-300/60"
                    aria-hidden
                  />
                  {quote}
                  <footer className="mt-2 not-italic text-xs text-white/50">
                    — {client}
                    {entry?.testimonialTranslated && (
                      <> · {t('projectDialog.translatedQuote')}</>
                    )}
                  </footer>
                </blockquote>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
