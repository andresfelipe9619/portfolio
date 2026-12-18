import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Footer } from '@/sections/footer';
import { Seo } from '@/components/seo';
import { ConsentChoice } from '@/components/consent-choice';
import { DATA } from '@/data/resume.tsx';

type Section = { title: string; body: string };

/**
 * The privacy page. Every line here describes what the code actually does
 * (see src/lib/consent.ts, src/instrument.ts and the contact form): change one,
 * change the other, or this page becomes the one thing on the site that lies.
 */
export default function Privacy() {
  const { t } = useTranslation();
  const sections = t('privacy.sections', {
    returnObjects: true,
    email: DATA.contact.email,
  }) as Section[] | string;

  return (
    <>
      <Seo
        title={t('seo.privacy.title')}
        description={t('seo.privacy.description')}
        path="/privacy"
      />
      <main className="relative flex min-h-[100dvh] flex-col bg-gray-950 text-white">
        <article className="mx-auto w-full max-w-3xl px-6 py-20">
          <Badge variant="secondary" className="mb-4 font-mono text-sm">
            {t('privacy.kicker')}
          </Badge>
          <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            {t('privacy.title')}
          </h1>
          <p className="mt-6 text-pretty text-white/70 md:text-lg">
            {t('privacy.subtitle')}
          </p>
          <p className="mt-3 font-mono text-xs text-white/50">
            {t('privacy.updated')}
          </p>

          <div className="mt-12 space-y-8">
            {Array.isArray(sections) &&
              sections.map((section) => (
                <section key={section.title}>
                  <h2 className="text-lg font-semibold">{section.title}</h2>
                  <p className="mt-2 leading-relaxed text-white/75">
                    {section.body}
                  </p>
                </section>
              ))}
          </div>

          <ConsentChoice />
        </article>
        <Footer />
      </main>
    </>
  );
}
