import { useEffect, type RefObject } from 'react';

export const motionConfig = {
  durations: {
    fast: 180,
    standard: 260,
    route: 320,
  },
  easings: {
    standard: 'cubic-bezier(0.2, 0.65, 0.3, 1)',
  },
  variants: {
    reveal: {
      fromTransform: 'translateY(10px)',
      toTransform: 'translateY(0)',
    },
  },
  staggerStep: 35,
} as const;

export function useMotionReveal<T extends HTMLElement>(
  ref: RefObject<T>,
  delayMs = 0,
) {
  useEffect(() => {
    const element = ref.current;
    if (!element || typeof window.matchMedia !== 'function') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window)) return;

    element.style.setProperty('--motion-duration', `${motionConfig.durations.standard}ms`);
    element.style.setProperty('--motion-easing', motionConfig.easings.standard);
    element.style.setProperty('--motion-delay', `${delayMs}ms`);
    element.style.setProperty('--motion-from-transform', motionConfig.variants.reveal.fromTransform);
    element.style.setProperty('--motion-to-transform', motionConfig.variants.reveal.toTransform);

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-motion-visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -32px 0px', threshold: 0.05 });

    observer.observe(element);
    return () => observer.disconnect();
  }, [delayMs, ref]);
}

export function useScrollProgress<T extends HTMLElement>(ref: RefObject<T>) {
  useEffect(() => {
    const element = ref.current;
    if (!element || typeof window.matchMedia !== 'function') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let frame = 0;
    const updateProgress = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const bounds = element.getBoundingClientRect();
        const distance = window.innerHeight + bounds.height;
        const progress = distance > 0
          ? Math.min(1, Math.max(0, (window.innerHeight - bounds.top) / distance))
          : 0;
        element.style.setProperty('--timeline-progress', String(progress));
      });
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, [ref]);
}
