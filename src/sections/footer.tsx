import { DATA } from '@/data/resume.tsx';
import { logEvent } from '@/lib/ga';
import { Dock, DockIcon } from '@/components/magicui/dock.tsx';
import { Icons } from '@/components/icons.tsx';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { SERVICES } from '@/data/services';
import { COLOMBIA_COPY } from '@/data/colombia';
import { usePageLanguage } from '@/hooks/use-page-language';
import { COLOMBIA_PATH } from '@/lib/site';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const SOURCE_URL = 'https://github.com/andresfelipe9619/portfolio';

export function Footer() {
  const { t } = useTranslation();
  const language = usePageLanguage();
  return (
    // A real <footer>: crawlers and site checkers look here for the contact
    // and legal links, and screen readers jump here as the page's end.
    <footer id="footer" className="bg-gray-950 text-white">
      <div className="mx-auto max-w-6xl px-6 py-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-1 text-sm text-white/60">
          <span>
            © {new Date().getFullYear()} {DATA.name}. {t('footerRights')}
          </span>
          {/* The consent gate, the CSP, the perf budgets and the tests are the
              best proof of craft on this site, and none of it is visible. */}
          <a
            href={SOURCE_URL}
            target="_blank"
            rel="noreferrer"
            className="text-white/50 underline-offset-4 hover:text-white hover:underline"
            onClick={() => logEvent('Footer', 'Source Click', SOURCE_URL)}
          >
            {t('footer.sourceLink')} ↗
          </a>
          <nav
            aria-label={t('footer.navLabel')}
            className="mt-1 flex flex-wrap gap-x-4 gap-y-1"
          >
            <Link
              to="/contact"
              className="text-white/70 underline-offset-4 hover:text-white hover:underline"
              onClick={() => logEvent('Footer', 'Contact Click', '/contact')}
            >
              {t('footer.contact')}
            </Link>
            <a
              href={`mailto:${DATA.contact.email}`}
              className="text-white/70 underline-offset-4 hover:text-white hover:underline"
              onClick={() => logEvent('Footer', 'Email Click', 'mailto')}
            >
              {DATA.contact.email}
            </a>
            <Link
              to="/privacy"
              className="text-white/70 underline-offset-4 hover:text-white hover:underline"
            >
              {t('footer.privacy')}
            </Link>
          </nav>
          {/* Every service page, on every page: crawlers find them, and so
              does anyone who scrolled past the offer that fits. */}
          <nav
            aria-label={t('services.navLabel')}
            className="flex flex-wrap gap-x-4 gap-y-1"
          >
            {SERVICES.map(({ slug, key }) => (
              <Link
                key={slug}
                to={`/services/${slug}`}
                className="text-white/70 underline-offset-4 hover:text-white hover:underline"
              >
                {t(`services.items.${key}.name`)}
              </Link>
            ))}
            {/* The Colombia page exists in Spanish only. */}
            {language === 'es' && (
              <Link
                to={COLOMBIA_PATH}
                className="text-white/70 underline-offset-4 hover:text-white hover:underline"
              >
                {COLOMBIA_COPY.footerLink}
              </Link>
            )}
          </nav>
        </div>
        <Dock className="border-white/10 bg-white/5">
          <Tooltip>
            <TooltipTrigger asChild>
              <motion.a
                href={DATA.contact.social.LinkedIn.url}
                aria-label="LinkedIn"
                target="_blank"
                rel="noreferrer"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() =>
                  logEvent(
                    'Footer',
                    'LinkedIn Click',
                    DATA.contact.social.LinkedIn.url,
                  )
                }
              >
                <DockIcon className="p-2 text-white/70 hover:text-white">
                  <Icons.linkedin className="h-5 w-5" />
                </DockIcon>
              </motion.a>
            </TooltipTrigger>
            <TooltipContent>
              <p>{t('footer.linkedinTooltip')}</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <motion.a
                href={DATA.contact.social.GitHub.url}
                aria-label="GitHub"
                target="_blank"
                rel="noreferrer"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() =>
                  logEvent(
                    'Footer',
                    'GitHub Click',
                    DATA.contact.social.GitHub.url,
                  )
                }
              >
                <DockIcon className="p-2 text-white/70 hover:text-white">
                  <Icons.github className="h-5 w-5" />
                </DockIcon>
              </motion.a>
            </TooltipTrigger>
            <TooltipContent>
              <p>{t('footer.githubTooltip')}</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <motion.a
                href={DATA.contact.social.Instagram.url}
                aria-label="Instagram"
                target="_blank"
                rel="noreferrer"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() =>
                  logEvent(
                    'Footer',
                    'Instagram Click',
                    DATA.contact.social.Instagram.url,
                  )
                }
              >
                <DockIcon className="p-2 text-white/70 hover:text-white">
                  <Icons.instagram className="h-5 w-5" />
                </DockIcon>
              </motion.a>
            </TooltipTrigger>
            <TooltipContent>
              <p>{t('footer.instagramTooltip')}</p>
            </TooltipContent>
          </Tooltip>
        </Dock>
      </div>
    </footer>
  );
}
