import { useTranslation } from 'react-i18next';
import { SectionHeading } from '@/components/section-heading';

type Belief = { title: string; body: string };

/**
 * Opinions competitors would argue with (landing-kb:
 * brand-personality-from-beliefs). They let the right clients self-select
 * and the wrong ones leave early, which saves everyone a call.
 */
export function Beliefs() {
  const { t } = useTranslation();
  const items = t('beliefs.items', { returnObjects: true }) as
    | Belief[]
    | string;

  return (
    <section
      id="beliefs"
      aria-labelledby="beliefs-title"
      className="mx-auto w-full max-w-6xl px-6 py-20"
    >
      <SectionHeading
        id="beliefs-title"
        kicker={t('beliefs.kicker')}
        title={t('beliefs.title')}
      />
      <ol className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-2">
        {Array.isArray(items) &&
          items.map((b, i) => (
            <li key={b.title} className="flex gap-4">
              <span
                aria-hidden
                className="font-mono text-sm text-blue-300/70 tabular-nums"
              >
                0{i + 1}
              </span>
              <div>
                <h3 className="text-lg font-semibold text-white">{b.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/70">
                  {b.body}
                </p>
              </div>
            </li>
          ))}
      </ol>
    </section>
  );
}
