import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Seo } from '@/components/seo';
import { Footer } from '@/sections/footer';
import { usePageLanguage } from '@/hooks/use-page-language';
import { allPosts, formatPublished, type Post } from '@/data/blog';
import { blogJsonLd } from '@/lib/structured-data';
import { BLOG_PATH, blogPostPath, localizedPath } from '@/lib/site';

/**
 * Every article, newest first. The articles are written in English and
 * Spanish; on the French and German pages the list is translated and each
 * link goes to the English text, marked as such.
 */
export default function Blog() {
  const { t } = useTranslation();
  const language = usePageLanguage();
  const posts = allPosts();

  return (
    <>
      <Seo
        title={t('seo.blog.title')}
        description={t('seo.blog.description')}
        path={BLOG_PATH}
        jsonLd={[blogJsonLd(t, language, posts)]}
      />
      <main className="relative flex min-h-[100dvh] flex-col bg-gray-950 text-white">
        <div className="mx-auto w-full max-w-3xl px-6 py-20">
          <Badge variant="secondary" className="mb-4 font-mono text-sm">
            {t('blog.kicker')}
          </Badge>
          <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            {t('blog.title')}
          </h1>
          <p className="mt-6 text-pretty text-white/70 md:text-lg">
            {t('blog.intro')}
          </p>

          <ul className="mt-14 space-y-10">
            {posts.map((post) => (
              <li key={post.slug}>
                <PostSummary post={post} />
              </li>
            ))}
          </ul>
        </div>
        <Footer />
      </main>
    </>
  );
}

function PostSummary({ post }: { post: Post }) {
  const { t } = useTranslation();
  const language = usePageLanguage();
  const written = post.languages.includes(language);
  const title = t(`blog.posts.${post.slug}.title`);
  const linkClass =
    'underline-offset-4 decoration-blue-300/60 hover:underline focus-visible:underline';

  return (
    <article className="border-t border-white/10 pt-8">
      <p className="flex flex-wrap items-center gap-3 text-sm text-white/50">
        <time dateTime={post.published}>
          {formatPublished(post.published, language)}
        </time>
        {!written && (
          <span className="rounded-full border border-white/15 px-2 py-0.5 text-xs">
            {t('blog.inEnglish')}
          </span>
        )}
      </p>
      <h2 className="mt-3 text-2xl font-semibold text-balance">
        {written ? (
          <Link to={blogPostPath(post.slug)} className={linkClass}>
            {title}
          </Link>
        ) : (
          // The text isn't in this language: leave the router (and its
          // language prefix) and open the English page.
          <a
            href={localizedPath(blogPostPath(post.slug), 'en')}
            hrefLang="en"
            className={linkClass}
          >
            {title}
          </a>
        )}
      </h2>
      <p className="mt-3 leading-relaxed text-white/70">
        {t(`blog.posts.${post.slug}.description`)}
      </p>
    </article>
  );
}
