import { useTranslation } from 'react-i18next';
import { Quote } from 'lucide-react';
import { STORIES } from '@/data/consulting';
import { TESTIMONIALS } from '@/data/timeline';
import { SectionHeading } from '@/components/section-heading';
import { PlaceholderNote } from '@/components/placeholder-note';

/**
 * Proof as judgment, not adjectives (landing-kb: credibility-show-judgment):
 * each story opens at the surprising moment, then shows the decision, what
 * was advised against, and what changed. A client's own published words sit
 * next to the story when they exist; nothing here is paraphrased into a quote.
 */
export function JudgmentStories() {
  const { t, i18n } = useTranslation();
  // Country names come from the browser, already translated.
  const regionName = new Intl.DisplayNames([i18n.language || 'en'], {
    type: 'region',
  });

  return (
    <section
      id="stories"
      aria-labelledby="stories-title"
      className="mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-20"
    >
      <SectionHeading
        id="stories-title"
        kicker={t('stories.kicker')}
        title={t('stories.title')}
        subtitle={t('stories.subtitle')}
      />

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        {STORIES.map(({ id, client, region, flag }) => {
          const quote = TESTIMONIALS.find((q) => q.client === client)?.quote;
          return (
            <article
              key={id}
              aria-labelledby={`story-${id}`}
              className="flex flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-8"
            >
              <p className="text-xs uppercase tracking-wider text-white/50">
                <span aria-hidden>{flag}</span> {client} ·{' '}
                {regionName.of(region)}
              </p>
              <h3
                id={`story-${id}`}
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
              </dl>
              <PlaceholderNote text={t(`stories.items.${id}.placeholder`)} />
              {quote && (
                <blockquote className="mt-6 border-l-2 border-blue-300/40 pl-4 text-sm italic text-white/70">
                  <Quote
                    className="mb-2 h-4 w-4 text-blue-300/60"
                    aria-hidden
                  />
                  {quote}
                  <footer className="mt-2 not-italic text-xs text-white/50">
                    — {client}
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
