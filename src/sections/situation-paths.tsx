import { useTranslation } from 'react-i18next';
import { ArrowRight, Lightbulb, Siren, Rocket } from 'lucide-react';
import { SITUATION_PATHS, type SituationId } from '@/data/consulting';
import { SectionHeading } from '@/components/section-heading';
import { logEvent } from '@/lib/ga';
import { scrollToSection } from '@/lib/scroll';

const ICONS: Record<SituationId, typeof Lightbulb> = {
  idea: Lightbulb,
  running: Siren,
  ship: Rocket,
};

/**
 * Three situations, three doors (landing-kb: homepage-welcome-video-and-paths).
 * Visitors shouldn't have to work out the business; they pick the sentence
 * that sounds like them.
 */
export function SituationPaths() {
  const { t } = useTranslation();

  return (
    <section
      id="paths"
      aria-labelledby="paths-title"
      className="mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-20"
    >
      <SectionHeading
        id="paths-title"
        kicker={t('paths.kicker')}
        title={t('paths.title')}
        subtitle={t('paths.subtitle')}
      />
      <ul className="mt-10 grid gap-6 md:grid-cols-3">
        {SITUATION_PATHS.map(({ id, target }) => {
          const Icon = ICONS[id];
          const worries = t(`paths.items.${id}.worries`, {
            returnObjects: true,
          }) as string[] | string;
          return (
            <li
              key={id}
              className="flex flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-6"
            >
              <Icon className="h-6 w-6 text-blue-300" aria-hidden />
              <h3 className="mt-4 text-xl font-semibold">
                {t(`paths.items.${id}.label`)}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-white/70">
                {t(`paths.items.${id}.situation`)}
              </p>
              {Array.isArray(worries) && (
                <ul className="mt-4 space-y-2 text-sm text-white/80">
                  {worries.map((w) => (
                    <li key={w} className="flex gap-2">
                      <span aria-hidden className="text-blue-300">
                        ?
                      </span>
                      {w}
                    </li>
                  ))}
                </ul>
              )}
              <button
                type="button"
                onClick={() => {
                  logEvent('Paths', 'Choose', id);
                  // The offer cards load lazily; until they do, land on their section.
                  scrollToSection(target, 'offers');
                }}
                className="mt-auto inline-flex items-center gap-2 pt-6 text-left text-sm font-medium text-blue-300 underline-offset-4 hover:underline"
              >
                {t(`paths.items.${id}.cta`)}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
