'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { MethodEngine } from '@/components/three/method-engine';
import { detectQuality } from '@/components/three/quality';

const LAST = 5;
const SOFTWARE_GPU = /swiftshader|llvmpipe|software|basic render/i;

/**
 * Drives "How we build" by scroll (MethodArt + the 3D method scene).
 *
 * Progress q (0 → 1) comes from the motion engine's pin on desktop
 * (`build:progress`), and otherwise from where the drawing sits on screen:
 * it starts as the drawing comes in and is complete before it leaves. The
 * six stages follow q in both the SVG drawing (`data-step`) and the 3D scene,
 * which replaces the drawing on capable devices. The matching steps-list item
 * gets `data-art-active`.
 *
 * Without `js-motion` (reduced motion, ?motion=off, no JavaScript) it stays on
 * the finished building, which is also what the server renders.
 */
export function MethodArtController({
  names,
  tag,
  children,
}: {
  names: string[];
  tag: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [step, setStep] = useState(LAST);
  const [is3d, setIs3d] = useState(false);

  useEffect(() => {
    const el = ref.current;
    const html = document.documentElement.classList;
    if (!el || !html.contains('js-motion')) return;
    const section = el.closest('section');
    const pinCandidate =
      section?.dataset.build === 'scrub' && window.matchMedia('(min-width: 1024px)').matches;
    let pinned = false;
    let engine: MethodEngine | null = null;
    let disposed = false;
    let q = 0;

    const set = (next: number) => {
      q = Math.min(1, Math.max(0, next));
      setStep(Math.min(LAST, Math.floor(q * 6)));
      engine?.setProgress(q);
    };

    const fromScroll = () => {
      if (pinned) return;
      const vh = window.innerHeight;
      if (pinCandidate && section && section.getBoundingClientRect().top > 0) return set(0);
      const r = el.getBoundingClientRect();
      set((vh * 0.85 - r.top) / (vh * 0.5 + r.height));
    };
    const onProgress = (e: Event) => {
      pinned = true;
      set((e as CustomEvent<{ progress: number }>).detail.progress);
    };

    section?.addEventListener('build:progress', onProgress);
    window.addEventListener('scroll', fromScroll, { passive: true });
    fromScroll();

    // The 3D scene: only when allowed, and only once the section is near.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        near.disconnect();
        if (html.contains('motion-lite')) return;
        void (async () => {
          const quality = await detectQuality();
          if (disposed || !quality.settings.webgl || !canvas.current) return;
          if (quality.gpu && SOFTWARE_GPU.test(quality.gpu)) return;
          let mount: typeof import('@/components/three/method-engine').mountMethod;
          try {
            ({ mountMethod: mount } = await import('@/components/three/method-engine'));
          } catch {
            return; // The drawing stays.
          }
          if (disposed || !canvas.current) return;
          engine = mount(canvas.current, {
            settings: quality.settings,
            onReady: () => setIs3d(true),
          });
          engine.setProgress(q);
        })();
      },
      { rootMargin: '60% 0px' },
    );
    near.observe(el);

    return () => {
      disposed = true;
      near.disconnect();
      window.removeEventListener('scroll', fromScroll);
      section?.removeEventListener('build:progress', onProgress);
      engine?.dispose();
    };
  }, []);

  useEffect(() => {
    const section = ref.current?.closest('section');
    section
      ?.querySelectorAll('[data-build-step]')
      .forEach((li, i) => li.toggleAttribute('data-art-active', i === step));
  }, [step]);

  return (
    <div ref={ref} className="method-art" data-step={step} data-3d={is3d ? 'ready' : undefined}>
      <p className="method-art__label mono-label">
        <span className="method-art__num">{String(step + 1).padStart(2, '0')}</span> · {names[step]}
      </p>
      <div className="method-art__stage">
        {children}
        <canvas ref={canvas} className="method-art__canvas" aria-hidden="true" />
        {is3d && step === LAST && <p className="method-art__tag mono-label">{tag}</p>}
      </div>
    </div>
  );
}
