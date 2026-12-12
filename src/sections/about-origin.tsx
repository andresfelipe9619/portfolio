import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { RainbowButton } from '@/components/magicui/rainbow-button';
import { AuroraText } from '@/components/magicui/aurora-text';
import { SectionHeading } from '@/components/section-heading';
import { PlaceholderNote } from '@/components/placeholder-note';
import { DATA } from '@/data/resume';

/**
 * The "I got tired of seeing ___" story (landing-kb: origin-story-why-different),
 * a human photo, and the favourite quote, which reads as a mission statement
 * now that rescuing software is the job. The résumé (and its virus-scan joke)
 * lives here, off the path to booking.
 */
export function AboutOrigin({ onResumeClick }: { onResumeClick: () => void }) {
  const { t } = useTranslation();
  const origin = t('about.origin', { returnObjects: true }) as
    | string[]
    | string;

  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-20"
    >
      <div className="grid gap-10 md:grid-cols-[auto,1fr] md:items-start">
        <Avatar className="size-28 border shadow-xl">
          <AvatarImage
            alt={DATA.name}
            src={DATA.avatarUrl}
            srcSet={DATA.avatarSrcSet}
            sizes="112px"
            width={112}
            height={112}
            decoding="async"
            loading="lazy"
          />
          <AvatarFallback>{DATA.initials}</AvatarFallback>
        </Avatar>
        <div>
          <SectionHeading
            id="about-title"
            kicker={t('about.kicker')}
            title={t('about.title')}
          />
          <div className="mt-6 max-w-3xl space-y-4 text-pretty leading-relaxed text-white/80">
            {Array.isArray(origin) && origin.map((p) => <p key={p}>{p}</p>)}
          </div>
          <PlaceholderNote text={t('about.originPlaceholder')} />
          <p className="mt-6 text-sm text-white/60">{t('about.facts')}</p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <RainbowButton
              className="rounded-full px-6 py-3"
              onClick={onResumeClick}
            >
              {t('downloadResume')}
            </RainbowButton>
            <Link
              to="/projects"
              className="text-sm text-white/70 underline-offset-4 hover:text-white hover:underline"
            >
              {t('about.history')} →
            </Link>
          </div>
        </div>
      </div>

      <figure className="mx-auto mt-20 max-w-4xl text-center">
        <figcaption className="mb-6 flex items-center justify-center gap-4 text-xs font-semibold uppercase tracking-[0.3em] text-blue-400/80">
          <span className="h-px w-12 bg-blue-400/30" />
          {t('favoriteQuote.label')}
          <span className="h-px w-12 bg-blue-400/30" />
        </figcaption>
        <blockquote className="text-3xl font-medium leading-[1.3] text-white/90 sm:text-4xl md:text-5xl">
          {t('favoriteQuote.before')}
          <AuroraText>{t('favoriteQuote.highlight1')}</AuroraText>
          {t('favoriteQuote.middle')}
          <AuroraText>{t('favoriteQuote.highlight2')}</AuroraText>
          {t('favoriteQuote.after')}
        </blockquote>
        <p className="mt-6 text-sm uppercase tracking-[0.2em] text-white/50">
          Jessica Gaston
        </p>
      </figure>
    </section>
  );
}
