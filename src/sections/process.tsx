import { useTranslation } from 'react-i18next';
import { SectionHeading } from '@/components/section-heading';

type Step = { title: string; body: string };

/**
 * "Receipts First" — the process, named because it's done the same way every
 * time (landing-kb: name-your-process), followed by the right-hand column of
 * the two-column exercise: what the client no longer has to deal with
 * (landing-kb: what-they-no-longer-deal-with).
 */
export function Process() {
  const { t } = useTranslation();
  const steps = t('process.steps', { returnObjects: true }) as Step[] | string;
  const noLonger = t('process.noLonger', { returnObjects: true }) as
    | string[]
    | string;

  return (
    <section
      id="process"
      aria-labelledby="process-title"
      className="mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-20"
    >
      <SectionHeading
        id="process-title"
        kicker={t('process.kicker')}
        title={t('process.title')}
        subtitle={t('process.subtitle')}
      />

      <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.isArray(steps) &&
          steps.map((s, i) => (
            <li
              key={s.title}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-6"
            >
              <span className="font-mono text-sm text-blue-300">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-3 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/70">
                {s.body}
              </p>
            </li>
          ))}
      </ol>

      <div className="mt-12 rounded-2xl border border-white/10 p-6 sm:p-8">
        <h3 className="text-lg font-semibold">{t('process.noLongerTitle')}</h3>
        {Array.isArray(noLonger) && (
          <ul className="mt-5 grid gap-3 text-sm text-white/80 sm:grid-cols-2 lg:grid-cols-3">
            {noLonger.map((item) => (
              <li key={item} className="flex gap-2">
                <span aria-hidden className="text-white/40 line-through">
                  ✕
                </span>
                {item}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
