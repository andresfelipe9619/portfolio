import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FOCUS_AREAS, type Focus } from '@/data/timeline';
import { type LocalizedItem } from '@/lib/timeline';
import { useTimelineItems } from '@/hooks/use-timeline-items';
import { badgeVariants } from '@/components/constants.ts';
import { Ripple } from '@/components/magicui/ripple';
import { cn } from '@/lib/utils';
import ProjectDialog from '@/components/project-dialog';

type Filter = 'all' | Focus;

export default function ProjectsGrid() {
  const { t } = useTranslation();
  const items = useTimelineItems();
  const [showProjectDialog, setShowProjectDialog] = useState(false);
  const [selectedProject, setSelectedProject] = useState<LocalizedItem | null>(
    null,
  );
  const [filter, setFilter] = useState<Filter>('all');

  // Six kinds of work instead of thirty-odd industries: a visitor looking for
  // cloud work finds all of it behind one button. A filter with nothing
  // behind it never shows.
  const filters = useMemo<Filter[]>(
    () => [
      'all',
      ...FOCUS_AREAS.filter((focus) =>
        items.some((it) => it.focus.includes(focus)),
      ),
    ],
    [items],
  );

  const filteredItems = useMemo(
    () =>
      filter === 'all'
        ? items
        : items.filter((it) => it.focus.includes(filter)),
    [items, filter],
  );

  const handleProjectClick = (project: LocalizedItem) => {
    import('@/lib/ga').then(({ logEvent }) => {
      logEvent('Projects', 'View Detail', project.id);
    });
    setSelectedProject(project);
    setShowProjectDialog(true);
  };

  return (
    <>
      <ProjectDialog
        open={showProjectDialog}
        onOpenChange={setShowProjectDialog}
        project={selectedProject}
      />
      <div className="mt-12 w-full">
        <div
          role="group"
          aria-label={t('projectsPage.filterLabel')}
          className="flex flex-wrap justify-center gap-2"
        >
          {filters.map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
              className={cn(
                badgeVariants({
                  variant: filter === key ? 'secondary' : 'outline',
                }),
                'cursor-pointer px-3 py-1 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300',
              )}
            >
              {t(`projectsPage.filters.${key}`)}
            </button>
          ))}
        </div>
        <p className="sr-only" aria-live="polite">
          {t('projectsPage.count', { count: filteredItems.length })}
        </p>
        <motion.ul
          layout
          className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence>
            {filteredItems.map((it) => (
              <motion.li
                layout
                key={it.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
                whileHover={{ scale: 1.02 }}
                className="relative rounded-xl"
              >
                <Ripple className="pointer-events-none opacity-40" />
                {/* A real button: Tab reaches every project, Enter opens it. */}
                <button
                  type="button"
                  onClick={() => handleProjectClick(it)}
                  className="relative w-full cursor-pointer select-none rounded-xl p-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300"
                >
                  <span className="relative z-10 flex flex-col gap-2">
                    <span className="flex items-center justify-between text-xs text-white/60">
                      <span>{it.period ?? it.year}</span>
                      {it.flag && (
                        <span className="text-lg leading-none">
                          <span aria-hidden>{it.flag}</span>
                          {it.countryLabel && (
                            <span className="sr-only">{it.countryLabel}</span>
                          )}
                        </span>
                      )}
                    </span>
                    <span className="font-medium">{it.title}</span>
                    <span className="text-xs text-white/60">
                      {it.area && <span>{it.area}</span>}
                      {it.kind && it.area && <span> · </span>}
                      {it.kind && <span>{it.kind}</span>}
                    </span>
                    {it.stack?.length ? (
                      <span className="mt-1 flex flex-wrap gap-1">
                        {it.stack.slice(0, 3).map((tech) => (
                          <span
                            key={tech}
                            className={badgeVariants({ variant: 'outline' })}
                          >
                            {tech}
                          </span>
                        ))}
                      </span>
                    ) : null}
                  </span>
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </div>
    </>
  );
}
