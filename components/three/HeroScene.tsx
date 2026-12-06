'use client';

import { useEffect, useRef, useState } from 'react';
import type { HeroEngine, HeroPhase } from './hero-engine';
import { detectQuality } from './quality';

export interface HeroSceneLabels {
  scan: string;
  base: string;
  floors: string;
  done: string;
  hint: string;
}

/** Software renderers (headless browsers, VMs) get the static illustration. */
const SOFTWARE_GPU = /swiftshader|llvmpipe|software|basic render/i;
/** The building is complete at this share of the hero's sticky scroll range. */
const COMPLETE_AT = 0.85;
const PHASES: HeroPhase[] = ['scan', 'base', 'floors', 'done'];

/**
 * Mounts the hero's 3D building over the static illustration (§7.4, §7.11).
 *
 * Nothing 3D loads with the page: after the `load` event, when the browser is
 * idle, the quality tier is detected; only `high` and `medium` tiers fetch
 * three.js. Without JavaScript, with reduced motion, `?motion=off|lite`, a
 * low tier, a software renderer or a failed download, the static drawing of
 * the finished building simply stays. The canvas is decorative; the HUD
 * says in words what it shows.
 */
export function HeroScene({ labels }: { labels: HeroSceneLabels }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [hud, setHud] = useState<{ phase: HeroPhase; points: number; floor: number } | null>(null);

  useEffect(() => {
    const html = document.documentElement.classList;
    if (!html.contains('js-motion') || html.contains('motion-lite')) return;
    let disposed = false;
    let engine: HeroEngine | null = null;
    let idle = 0;
    const section = wrap.current?.closest('section');

    let scrolly = false;
    const onScroll = () => {
      const vh = window.innerHeight;
      if (scrolly && section) {
        // Desktop: the hero holds while the building rises (globals.css).
        const range =
          section.offsetHeight - (vh - section.getBoundingClientRect().top - window.scrollY);
        engine?.setScroll(window.scrollY / (Math.max(1, range) * COMPLETE_AT));
        return;
      }
      // Phones, or a reader already scrolled: follow the canvas on screen.
      const top = canvas.current?.getBoundingClientRect().top ?? vh;
      engine?.setScroll((vh * 0.85 - top) / (vh * 0.7));
    };

    async function start() {
      const quality = await detectQuality();
      if (disposed || !quality.settings.webgl || !canvas.current) return;
      if (quality.gpu && SOFTWARE_GPU.test(quality.gpu)) return;
      let mountHero: typeof import('./hero-engine').mountHero;
      try {
        ({ mountHero } = await import('./hero-engine'));
      } catch {
        return; // The 3D chunk didn't load (offline, blocked): the drawing stays.
      }
      if (disposed || !canvas.current) return;
      engine = mountHero(canvas.current, {
        settings: quality.settings,
        onPhase: (phase, info) => setHud({ phase, ...info }),
        onReady: () => {
          wrap.current?.parentElement?.setAttribute('data-3d', 'ready');
          // Only at the top of the page, so nothing visible moves (no layout shift).
          if (window.matchMedia('(min-width: 1024px)').matches && window.scrollY < 40) {
            scrolly = true;
            section?.setAttribute('data-scrolly', '');
          }
          onScroll();
        },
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

  const active = hud ? PHASES.indexOf(hud.phase) : -1;
  const lang = typeof document === 'undefined' ? undefined : document.documentElement.lang;
  const text = (phase: HeroPhase) =>
    labels[phase]
      .replace('{points}', (hud?.points ?? 0).toLocaleString(lang || undefined))
      .replace('{floor}', String(Math.max(1, hud?.floor ?? 1)));

  return (
    <div ref={wrap} className="hero-3d" aria-hidden="true">
      <canvas ref={canvas} className="hero-3d__canvas" />
      {hud && (
        <div className="hero-3d__hud mono-label">
          <ol>
            {PHASES.map((phase, i) => (
              <li key={phase} data-state={i < active ? 'done' : i === active ? 'active' : 'todo'}>
                <span className="hero-3d__dot" />
                {text(phase)}
              </li>
            ))}
          </ol>
          {hud.phase === 'base' && <p className="hero-3d__hint">{labels.hint} ↓</p>}
        </div>
      )}
    </div>
  );
}
