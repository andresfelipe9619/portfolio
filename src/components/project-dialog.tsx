import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Highlighter } from '@/components/magicui/highlighter';
import { type FlattenedItem } from '@/lib/timeline';
import { ExternalLink, QuoteIcon, BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ShimmerButton } from '@/components/magicui/shimmer-button';
import { useTranslation } from 'react-i18next';
import { STORIES } from '@/data/consulting';

interface ProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: FlattenedItem | null;
}

const ProjectDialog = ({ open, onOpenChange, project }: ProjectDialogProps) => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  if (!project) return null;

  // Challenges and solutions are written as pairs: the story is the problem
  // and what was done about it, side by side.
  // Projects that are also a judgment story on Home tell that story here,
  // translated, instead of a second English copy of it.
  const story = STORIES.find((s) => s.client === project.client);
  const summary = story
    ? t(`stories.items.${story.id}.context`)
    : (project.summary ?? project.description);

  const hardParts = (project.challenges ?? []).map((challenge, i) => ({
    challenge,
    solution: project.solutions?.[i],
  }));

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
            {project.year}
            {project.area && <span> · {project.area}</span>}
            {project.kind && <span> · {project.kind}</span>}
            {project.country && <span> · {project.country}</span>}
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4 space-y-4 text-sm leading-relaxed">
          {summary && <p>{summary}</p>}
          {story &&
            (['decision', 'against', 'result'] as const).map((k) => (
              <div key={k}>
                <h4 className="font-medium">{t(`stories.labels.${k}`)}</h4>
                <p className="mt-1 text-white/80">
                  {t(`stories.items.${story.id}.${k}`)}
                </p>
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
          {project.objectives && project.objectives.length > 0 && (
            <div>
              <h4 className="font-medium">{t('projectDialog.objectives')}</h4>
              <ul className="mt-1 list-disc list-inside space-y-1">
                {project.objectives.map((obj) => (
                  <li key={obj}>{obj}</li>
                ))}
              </ul>
            </div>
          )}
          {hardParts.length > 0 && (
            <div>
              <h4 className="font-medium">{t('projectDialog.hardPart')}</h4>
              <ul className="mt-2 space-y-3">
                {hardParts.map(({ challenge, solution }) => (
                  <li key={challenge}>
                    <p className="text-white/90">{challenge}</p>
                    {solution && (
                      <p className="mt-1 text-white/65">
                        <span className="text-blue-300 after:content-[':']">
                          {t('stories.labels.decision')}
                        </span>{' '}
                        {solution}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {project.achievements && project.achievements.length > 0 && (
            <div>
              <h4 className="font-medium">{t('stories.labels.result')}</h4>
              <ul className="mt-1 list-disc list-inside space-y-1">
                {project.achievements.map((ach) => (
                  <li key={ach}>{ach}</li>
                ))}
              </ul>
            </div>
          )}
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
                      {link.label}
                      <ExternalLink className="h-3 w-3" />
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
