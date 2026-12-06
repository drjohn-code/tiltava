'use client';

import { useEffect, useRef, useState } from 'react';
import type { HeroEngine, HeroPhase } from './hero-engine';
import { detectQuality } from './quality';

export interface HeroSceneLabels {
  scan: string;
  structure: string;
  logo: string;
  idle: string;
}

/** Software renderers (headless browsers, VMs) get the static illustration. */
const SOFTWARE_GPU = /swiftshader|llvmpipe|software|basic render/i;

/**
 * Mounts the hero's 3D scene over the static illustration (§7.4, §7.11).
 *
 * Nothing 3D loads with the page: after the `load` event, when the browser is
 * idle, the quality tier is detected; only `high` and `medium` tiers fetch
 * three.js. Without JavaScript, with reduced motion, `?motion=off|lite`, a
 * low tier or a software renderer, the static SVG simply stays. The canvas
 * is decorative; the HUD repeats in words what the animation shows.
 */
export function HeroScene({ labels }: { labels: HeroSceneLabels }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [hud, setHud] = useState<{ phase: HeroPhase; points: number } | null>(null);

  useEffect(() => {
    const html = document.documentElement.classList;
    if (!html.contains('js-motion') || html.contains('motion-lite')) return;
    let disposed = false;
    let engine: HeroEngine | null = null;
    let idle = 0;
    const section = wrap.current?.closest('section');

    const onScroll = () => {
      const h = section?.offsetHeight || window.innerHeight;
      engine?.setScroll(window.scrollY / h);
    };

    async function start() {
      const quality = await detectQuality();
      if (disposed || !quality.settings.webgl || !canvas.current) return;
      if (quality.gpu && SOFTWARE_GPU.test(quality.gpu)) return;
      let mountHero: typeof import('./hero-engine').mountHero;
      try {
        ({ mountHero } = await import('./hero-engine'));
      } catch {
        return; // The 3D chunk didn't load (offline, blocked): the illustration stays.
      }
      if (disposed || !canvas.current) return;
      engine = mountHero(canvas.current, {
        settings: quality.settings,
        onPhase: (phase, points) => setHud({ phase, points }),
        onReady: () => wrap.current?.parentElement?.setAttribute('data-3d', 'ready'),
      });
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    const kick = () => {
      idle =
        typeof window.requestIdleCallback === 'function'
          ? window.requestIdleCallback(() => void start(), { timeout: 2500 })
          : window.setTimeout(() => void start(), 800);
    };
    if (document.readyState === 'complete') kick();
    else window.addEventListener('load', kick, { once: true });

    return () => {
      disposed = true;
      window.removeEventListener('load', kick);
      window.removeEventListener('scroll', onScroll);
      if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idle);
      window.clearTimeout(idle);
      engine?.dispose();
    };
  }, []);

  const steps: HeroPhase[] = ['scan', 'structure', 'logo'];
  const activeIndex = hud ? (hud.phase === 'idle' ? 3 : steps.indexOf(hud.phase)) : -1;

  return (
    <div ref={wrap} className="hero-3d" aria-hidden="true">
      <canvas ref={canvas} className="hero-3d__canvas" />
      {hud && (
        <ol className="hero-3d__hud mono-label">
          {steps.map((step, i) => (
            <li
              key={step}
              data-state={i < activeIndex ? 'done' : i === activeIndex ? 'active' : 'todo'}
            >
              <span className="hero-3d__dot" />
              {labels[step].replace(
                '{points}',
                hud.points.toLocaleString(document.documentElement.lang || undefined),
              )}
            </li>
          ))}
          <li data-state={activeIndex >= 3 ? 'active' : 'todo'}>
            <span className="hero-3d__dot" />
            {labels.idle}
          </li>
        </ol>
      )}
    </div>
  );
}
