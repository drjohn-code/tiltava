'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

/**
 * Exposes how far its element has travelled through the viewport as the CSS
 * variable `--p` (0 → 1), so a drawing can develop as the reader scrolls.
 * It starts when the element's top reaches 90 % of the viewport and is
 * complete when the element's middle reaches 40 %, while it is still on
 * screen. Without `js-motion` (no JavaScript, reduced motion, ?motion=off)
 * `--p` is never set, and CSS falls back to `var(--p, 1)`: the finished
 * drawing.
 */
export function ScrollProgress({
  className,
  style,
  children,
  ...data
}: {
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
} & Record<`data-${string}`, string>) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !document.documentElement.classList.contains('js-motion')) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = (vh * 0.9 - r.top) / (vh * 0.5 + r.height * 0.5);
      el.style.setProperty('--p', Math.min(1, Math.max(0, p)).toFixed(3));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);
  return (
    <div ref={ref} className={className} style={style} {...data}>
      {children}
    </div>
  );
}
