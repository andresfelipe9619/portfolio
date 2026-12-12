import { cn } from '@/lib/utils';

interface SectionHeadingProps {
  kicker: string;
  title: string;
  subtitle?: string;
  className?: string;
  id?: string;
}

/** The kicker / title / subtitle trio every consulting section opens with. */
export function SectionHeading({
  kicker,
  title,
  subtitle,
  className,
  id,
}: SectionHeadingProps) {
  return (
    <div className={cn('max-w-3xl', className)}>
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-blue-300/80">
        {kicker}
      </p>
      <h2
        id={id}
        className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl"
      >
        {title}
      </h2>
      {subtitle && (
        <p className="mt-4 text-pretty text-white/70 md:text-lg">{subtitle}</p>
      )}
    </div>
  );
}
