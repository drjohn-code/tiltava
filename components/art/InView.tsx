'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * Sets `data-inview` on its element the first time it is well inside the
 * viewport. CSS uses it to start a section illustration; the pre-animation
 * state only applies under `.js-motion`, so without JavaScript or with
 * reduced motion the final state shows straight away.
 */
export function InView({
  className,
  threshold = 0.35,
  children,
}: {
  className?: string;
  threshold?: number;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          el.setAttribute('data-inview', '');
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
