import { Footer } from '@/sections/footer';
import ProjectsGrid from '@/components/ProjectsGrid';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from 'react-i18next';
import { useTimeEasterEgg } from '@/hooks/use-easter-egg';
import { Seo } from '@/components/seo';
import ExperienceRoulette from '@/sections/experience-roulette';

export default function Projects() {
  const { t } = useTranslation();
  useTimeEasterEgg(
    'projects-time',
    t('easterEggs.projectsTimeTitle'),
    t('easterEggs.watcherDesc'),
  );
  return (
    <>
      <Seo
        title={t('seo.projects.title')}
        description={t('seo.projects.description')}
        path="/projects"
      />
      <main className="relative flex flex-col min-h-[100dvh] overflow-hidden bg-gray-950 text-white">
        <section id="projects" className="relative py-24">
          <div className="relative z-10 mx-auto flex w-full max-w-none flex-col items-center px-6">
            <div className="mx-auto max-w-4xl text-center">
              <Badge variant="secondary" className="mb-4 text-sm font-mono">
                /projects
              </Badge>
              <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl md:text-7xl">
                {t('projectsTitle')}
              </h1>
              <p className="mx-auto mt-10 max-w-4xl text-balance text-white/70 md:text-lg">
                {t('projectsSubtitle')}
              </p>
            </div>
            <ProjectsGrid />
          </div>
        </section>
        {/* The timeline moved here from Home, which now sells the consulting. */}
        <ExperienceRoulette showAllLink={false} />
        <Footer />
      </main>
    </>
  );
}
