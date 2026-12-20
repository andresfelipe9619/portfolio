import { use, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MoveLeft } from 'lucide-react';
import { RainbowButton } from '@/components/magicui/rainbow-button';
import { Seo } from '@/components/seo';
import { Footer } from '@/sections/footer';
import { usePageLanguage } from '@/hooks/use-page-language';
import { BOOKING_LINK_PROPS } from '@/data/consulting';
import {
  formatPublished,
  loadArticle,
  postBySlug,
  readingMinutes,
  wordCount,
  type Post,
} from '@/data/blog';
import { serviceBySlug } from '@/data/services';
import { logEvent, logKeyEvent } from '@/lib/ga';
import { blogPostingJsonLd } from '@/lib/structured-data';
import { blogPostPath, type Language } from '@/lib/site';
import NotFound from './NotFound';

/**
 * One article at /blog/<slug>, in the languages it is written in (English and
 * Spanish). Any other language gets the 404, like any page that isn't there.
 */
export default function BlogPost() {
  const { slug } = useParams<{ slug: string }>();
  const language = usePageLanguage();
  const post = postBySlug(slug);
  if (!post || !post.languages.includes(language)) return <NotFound />;
  return <PostContent key={post.slug} post={post} language={language} />;
}

function PostContent({ post, language }: { post: Post; language: Language }) {
  const { t } = useTranslation();
  // Suspends until the text has loaded; the prerender waits for it, so the
  // HTML already holds the whole article.
  const article = use(loadArticle(language, post.slug));
  const base = `blog.posts.${post.slug}`;
  const title = t(`${base}.title`);
  const description = t(`${base}.description`);
  const service = serviceBySlug(post.service);
  const where = `Blog: ${post.slug}`;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [post.slug]);

  return (
    <>
      <Seo
        title={t(`${base}.seoTitle`)}
        description={description}
        path={blogPostPath(post.slug)}
        ogType="article"
        jsonLd={[
          blogPostingJsonLd(
            post,
            title,
            description,
            language,
            wordCount(article),
          ),
        ]}
      />
      <main className="relative flex min-h-[100dvh] flex-col bg-gray-950 text-white">
        <article className="mx-auto w-full max-w-3xl px-6 py-20">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white"
          >
            <MoveLeft className="h-4 w-4" aria-hidden />
            {t('blog.back')}
          </Link>

          <p className="mt-10 text-sm text-white/50">
            <time dateTime={post.published}>
              {formatPublished(post.published, language)}
            </time>
            <span aria-hidden> · </span>
            {t('blog.minutes', { count: readingMinutes(article) })}
          </p>
          <h1 className="mt-3 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            {title}
          </h1>
          <p className="mt-6 text-pretty text-white/70 md:text-lg">
            {description}
          </p>

          <div className="mt-12 space-y-5 leading-relaxed text-white/80 md:text-lg">
            {article.body.map((block, i) => {
              if (block.type === 'h2') {
                return (
                  <h2
                    key={i}
                    className="pt-6 text-2xl font-semibold text-white"
                  >
                    {block.text}
                  </h2>
                );
              }
              if (block.type === 'ul') {
                return (
                  <ul key={i} className="list-disc space-y-2 pl-6">
                    {block.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                );
              }
              return <p key={i}>{block.text}</p>;
            })}
          </div>

          <section
            aria-labelledby="post-cta"
            className="mt-16 rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center"
          >
            <h2 id="post-cta" className="text-2xl font-semibold">
              {t('blog.ctaTitle')}
            </h2>
            <p className="mx-auto mt-3 max-w-md text-white/70">
              {t('blog.ctaBody')}
            </p>
            <RainbowButton asChild className="mt-6 rounded-full px-6 py-3">
              <a
                {...BOOKING_LINK_PROPS}
                onClick={() => {
                  logEvent('Contact', 'Intent', where);
                  logKeyEvent('book_call', { location: where });
                }}
              >
                {t('blog.cta')}
              </a>
            </RainbowButton>
            {service && (
              <p className="mt-6 text-sm text-white/60">
                {t('blog.related')}{' '}
                <Link
                  to={`/services/${service.slug}`}
                  className="text-white/80 underline-offset-4 hover:text-white hover:underline"
                >
                  {t(`services.items.${service.key}.name`)}
                </Link>
              </p>
            )}
          </section>
        </article>
        <Footer />
      </main>
    </>
  );
}
