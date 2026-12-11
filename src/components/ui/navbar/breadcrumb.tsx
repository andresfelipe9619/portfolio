import { useLocation } from 'react-router-dom';

export function Breadcrumb() {
  const location = useLocation();
  const path = location.pathname;

  const pageName = (path: string) => {
    if (path === '/') {
      return 'Home';
    }
    const name = path.slice(1);
    return name.charAt(0).toUpperCase() + name.slice(1);
  };

  return (
    <div className="flex min-w-0 items-center gap-2 font-mono text-sm text-gray-400">
      <span className="text-cyan-400">➜</span>
      {/* On a phone the page name is the part worth the room. */}
      <span className="truncate" data-testid="breadcrumb-path">
        <span className="hidden sm:inline">~/src/pages/</span>
        {pageName(path)}
      </span>
    </div>
  );
}
