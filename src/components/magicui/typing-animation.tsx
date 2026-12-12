'use client';

import { cn } from '@/lib/utils';
import { motion, type MotionProps, useInView } from 'motion/react';
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { useEffect, useMemo, useRef, useState } from 'react';

interface TypingAnimationProps extends MotionProps {
  children: string;
  className?: string;
  duration?: number;
  delay?: number;
  as?: React.ElementType;
  startOnView?: boolean;
  disabled?: boolean;
}

export function TypingAnimation({
  children,
  className,
  duration = 100,
  delay = 0,
  as: Component = 'div',
  startOnView = false,
  disabled = false,
  ...props
}: TypingAnimationProps) {
  // Reduced-motion visitors get the words, not the performance.
  // Hydration-safe: false while hydrating, so the first render matches the
  // prerendered HTML; the effect below fills the text in one render later.
  const prefersReducedMotion = usePrefersReducedMotion();
  const instant = disabled || prefersReducedMotion;

  // Created once per element type. Calling motion.create() on every render
  // hands React a brand-new component each time, so it threw away and rebuilt
  // the DOM node on every single keystroke of the animation.
  const MotionComponent = useMemo(
    () => motion.create(Component, { forwardMotionProps: true }),
    [Component],
  );

  const [displayedText, setDisplayedText] = useState<string>(
    instant ? children : '',
  );
  const [started, setStarted] = useState(false);
  const elementRef = useRef<HTMLElement | null>(null);
  const isInView = useInView(elementRef as React.RefObject<Element>, {
    amount: 0.3,
    once: true,
  });

  useEffect(() => {
    if (instant) setDisplayedText(children);
  }, [children, instant]);

  useEffect(() => {
    if (instant) return;

    if (!startOnView) {
      const startTimeout = setTimeout(() => {
        setStarted(true);
      }, delay);
      return () => clearTimeout(startTimeout);
    }

    if (!isInView) return;

    const startTimeout = setTimeout(() => {
      setStarted(true);
    }, delay);

    return () => clearTimeout(startTimeout);
  }, [delay, startOnView, isInView, instant]);

  useEffect(() => {
    if (instant || !started) return;

    const graphemes = Array.from(children);
    let i = 0;
    const typingEffect = setInterval(() => {
      if (i < graphemes.length) {
        setDisplayedText(graphemes.slice(0, i + 1).join(''));
        i++;
      } else {
        clearInterval(typingEffect);
      }
    }, duration);

    return () => {
      clearInterval(typingEffect);
    };
  }, [children, duration, started, instant]);

  return (
    <MotionComponent
      ref={elementRef}
      className={cn(
        'text-4xl font-bold leading-[5rem] tracking-[-0.02em]',
        className,
      )}
      {...props}
    >
      {displayedText}
    </MotionComponent>
  );
}
