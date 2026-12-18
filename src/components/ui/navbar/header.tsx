import { Link } from 'react-router-dom';
import { DATA } from '@/data/resume.tsx';
import { Dock, DockIcon } from '@/components/magicui/dock.tsx';
import { Folder, Terminal } from 'lucide-react';
import { Breadcrumb } from './breadcrumb';
import { LanguageSelector } from './language-selector';
import { useTranslation } from 'react-i18next';
import { BOOKING_LINK_PROPS } from '@/data/consulting';

export function Header(props: { onClick: () => void }) {
  const { t } = useTranslation();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-gray-950/80 backdrop-blur font-mono">
      {import.meta.env.VITE_UNDER_CONSTRUCTION_ENABLED === 'true' && (
        <div className="bg-yellow-500/10 py-1 text-center text-xs text-yellow-200">
          🚧 {t('underConstruction')}
        </div>
      )}
      <div className="mx-auto grid max-w-7xl grid-cols-3 items-center px-6 py-3">
        <Link to="/" className="flex items-center gap-2 text-sm font-semibold">
          <Terminal className="h-4 w-4 text-green-400" />
          <span>{DATA.name}</span>
        </Link>
        <div className="min-w-0 max-w-full justify-self-center">
          <Breadcrumb />
        </div>
        <div className="flex items-center gap-2 sm:gap-4 justify-self-end">
          {/* The one link every page needs: the next step. */}
          <a
            {...BOOKING_LINK_PROPS}
            onClick={() => {
              import('@/lib/ga').then(({ logEvent, logKeyEvent }) => {
                logEvent('Contact', 'Intent', 'Header');
                logKeyEvent('book_call', { location: 'Header' });
              });
            }}
            className="hidden whitespace-nowrap rounded-full bg-white px-3 py-1.5 font-sans text-xs font-medium text-gray-950 hover:bg-white/90 sm:inline-flex"
          >
            {t('nav.book')}
          </a>
          <LanguageSelector />
          <Dock>
            <DockIcon>
              <button
                aria-label="Toggle Explorer"
                onClick={() => {
                  import('@/lib/ga').then(({ logEvent }) => {
                    logEvent('Navigation', 'Toggle File Explorer');
                  });
                  props.onClick();
                }}
                className="px-2 py-1 cursor-pointer"
              >
                <Folder className="h-4 w-4" />
              </button>
            </DockIcon>
          </Dock>
        </div>
      </div>
    </header>
  );
}
