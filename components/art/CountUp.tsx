'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * A number that counts up once when it comes into view (§7.10): "25+" runs
 * 0 → 25 and keeps its suffix. The server renders the final value, and
 * nothing moves with reduced motion or without JavaScript.
 */
export function CountUp({ value, duration = 1200 }: { value: string; duration?: number }) {
  const match = /^(\d+)(.*)$/.exec(value);
  const target = match ? Number(match[1]) : NaN;
  const suffix = match?.[2] ?? '';
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const el = ref.current;
    if (!el || Number.isNaN(target)) return;
    if (!document.documentElement.classList.contains('js-motion')) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return; // already on screen
    setShown(`0${suffix}`);
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / duration);
          const eased = 1 - (1 - p) ** 3;
          setShown(`${Math.round(target * eased)}${suffix}`);
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [target, suffix, duration]);

  return <span ref={ref}>{shown}</span>;
}
