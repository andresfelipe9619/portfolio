import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Highlighter } from '@/components/magicui/highlighter';
import { type LocalizedItem } from '@/lib/timeline';
import { ExternalLink, QuoteIcon, BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ShimmerButton } from '@/components/magicui/shimmer-button';
import { useTranslation } from 'react-i18next';
import { FEATURED } from '@/data/featured';

interface ProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: LocalizedItem | null;
}

const ProjectDialog = ({ open, onOpenChange, project }: ProjectDialogProps) => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  if (!project) return null;

  // Every project reads the same way: the problem, what I did, and what
  // changed. A project that is also featured on Home tells that story here,
  // translated, instead of a second English copy of it.
  const story = FEATURED.find((s) => s.client === project.client);
  // Some stories carry translated specifics: the exact problems, and the
  // exact fixes. Missing ones come back as the key, which is not a list.
  const specifics = (part: 'problem' | 'did'): string[] => {
    if (!story) return [];
    const list: unknown = t(`stories.items.${story.id}.specifics.${part}`, {
      returnObjects: true,
    });
    return Array.isArray(list) ? (list as string[]) : [];
  };
  const sections: { key: string; label: string; items: string[] }[] = story
    ? [
        {
          key: 'problem',
          label: t('stories.labels.problem'),
          items: [
            t(`stories.items.${story.id}.context`),
            ...specifics('problem'),
          ],
        },
        {
          key: 'decision',
          label: t('stories.labels.decision'),
          items: [t(`stories.items.${story.id}.decision`), ...specifics('did')],
        },
        {
          key: 'against',
          label: t('stories.labels.against'),
          items: [t(`stories.items.${story.id}.against`)],
        },
        {
          key: 'result',
          label: t('stories.labels.result'),
          items: [t(`stories.items.${story.id}.result`)],
        },
      ]
    : [
        {
          key: 'problem',
          label: t('stories.labels.problem'),
          items: project.challenges ?? [],
        },
        {
          key: 'objectives',
          label: t('projectDialog.objectives'),
          items: project.objectives ?? [],
        },
        {
          key: 'decision',
          label: t('stories.labels.decision'),
          items: project.solutions ?? [],
        },
        {
          key: 'result',
          label: t('stories.labels.result'),
          items: project.achievements ?? [],
        },
      ];
  const summary = story ? null : (project.summary ?? project.description);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            {project.flag && <span>{project.flag}</span>}
            <Highlighter delay={200} iterations={2} action={'underline'}>
              {project.title}
            </Highlighter>
          </DialogTitle>
          <DialogDescription className="text-sm text-white/60">
            {project.period ?? project.year}
            {project.via && (
              <span> · {t('projectDialog.via', { name: project.via })}</span>
            )}
            {project.area && <span> · {project.area}</span>}
            {project.kind && <span> · {project.kind}</span>}
            {project.countryLabel && <span> · {project.countryLabel}</span>}
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4 space-y-4 text-sm leading-relaxed">
          {summary && <p>{summary}</p>}
          {sections
            .filter((section) => section.items.length > 0)
            .map((section) => (
              <div key={section.key}>
                <h4
                  className={
                    section.key === 'against'
                      ? 'font-medium text-rose-200/90'
                      : 'font-medium text-blue-200'
                  }
                >
                  {section.label}
                </h4>
                {/* A story opens in prose; the specifics follow as a list. */}
                {(story || section.items.length === 1) && (
                  <p className="mt-1 text-white/80">{section.items[0]}</p>
                )}
                {section.items.length > 1 && (
                  <ul className="mt-1 list-disc list-inside space-y-1 text-white/80">
                    {section.items.slice(story ? 1 : 0).map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          {project.stack?.length ? (
            <div>
              <h4 className="font-medium">{t('projectDialog.stack')}</h4>
              <div className="mt-1 flex flex-wrap gap-1">
                {project.stack.map((tech) => (
                  <Badge key={tech} variant="outline">
                    {tech}
                  </Badge>
                ))}
              </div>
            </div>
          ) : null}
          {project.links && project.links.length > 0 && (
            <div>
              <h4 className="font-medium">{t('projectDialog.links')}</h4>
              <ul className="mt-1 space-y-1">
                {project.links.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-blue-400 hover:underline"
                      onClick={() => {
                        import('@/lib/ga').then(({ logEvent }) => {
                          logEvent(
                            'Projects',
                            'External Link Click',
                            link.href,
                          );
                        });
                      }}
                    >
                      {t(`projectDialog.linkLabels.${link.label}`)}
                      <ExternalLink aria-hidden className="h-3 w-3" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {project.testimonial && (
            <div className="border-l-2 border-white/20 pl-4 italic">
              <QuoteIcon className="mb-1 h-4 w-4 text-blue-300" />
              {project.testimonial}
              {project.testimonialTranslated && (
                <p className="mt-1 text-xs not-italic text-white/50">
                  {t('projectDialog.translatedQuote')}
                </p>
              )}
            </div>
          )}

          {project.caseStudyId && (
            <div className="pt-4 flex justify-center border-t border-white/10 mt-6">
              <ShimmerButton
                shimmerColor="#3b82f6"
                shimmerSize="0.1em"
                className="w-full sm:w-auto px-8"
                onClick={() => {
                  onOpenChange(false);
                  navigate(`/case-studies/${project.caseStudyId}`);
                }}
              >
                <span className="flex items-center gap-2 whitespace-pre-wrap text-center text-sm font-medium leading-none tracking-tight text-white dark:from-white dark:to-slate-900/10 lg:text-lg">
                  <BookOpen className="h-5 w-5" />
                  {t('projectDialog.deepDive')}
                </span>
              </ShimmerButton>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProjectDialog;
