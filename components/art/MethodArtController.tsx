'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

const LAST = 5;
/** Autoplay pace when the section isn't pinned (phones, tablets). */
const STEP_MS = 1100;

/**
 * Drives the "How we build" illustration (MethodArt).
 *
 * - Desktop: the section is pinned (BuildSection mode="scrub") and the motion
 *   engine reports the active step in `build:progress` events; the drawing
 *   follows the scroll.
 * - Otherwise: when the drawing comes into view it plays the six stages once.
 * - Without `js-motion` (reduced motion, ?motion=off, no JavaScript) it stays
 *   on the finished building, which is also what the server renders.
 *
 * It also marks the matching item of the steps list with `data-art-active`.
 */
export function MethodArtController({ names, children }: { names: string[]; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(LAST);

  useEffect(() => {
    const el = ref.current;
    const html = document.documentElement.classList;
    if (!el || !html.contains('js-motion') || html.contains('motion-lite')) return;
    const section = el.closest('section');
    let pinned = false;
    let timer = 0;
    let played = false;

    // Below the fold: start from the empty site. In view already: leave it built.
    if (el.getBoundingClientRect().top > window.innerHeight) setStep(0);
    else played = true;

    const onProgress = (e: Event) => {
      const detail = (e as CustomEvent<{ step: number }>).detail;
      pinned = true;
      window.clearInterval(timer);
      setStep(Math.max(0, Math.min(LAST, detail.step)));
    };
    section?.addEventListener('build:progress', onProgress);

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || played) return;
        played = true;
        io.disconnect();
        // Give a pinned section a moment to take over before autoplaying.
        window.setTimeout(() => {
          if (pinned) return;
          let s = 0;
          setStep(0);
          timer = window.setInterval(() => {
            s += 1;
            setStep(Math.min(s, LAST));
            if (s >= LAST) window.clearInterval(timer);
          }, STEP_MS);
        }, 350);
      },
      { threshold: 0.45 },
    );
    io.observe(el);

    return () => {
      io.disconnect();
      window.clearInterval(timer);
      section?.removeEventListener('build:progress', onProgress);
    };
  }, []);

  useEffect(() => {
    const section = ref.current?.closest('section');
    section
      ?.querySelectorAll('[data-build-step]')
      .forEach((li, i) => li.toggleAttribute('data-art-active', i === step));
  }, [step]);

  return (
    <div ref={ref} className="method-art" data-step={step}>
      <p className="method-art__label mono-label">
        <span className="text-amber">{String(step + 1).padStart(2, '0')}</span> · {names[step]}
      </p>
      {children}
    </div>
  );
}
