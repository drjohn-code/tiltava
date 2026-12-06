'use client';

import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { SplitText } from 'gsap/SplitText';
import { useEffect } from 'react';
import { planScaffold, type Density, type PartKind } from '@/lib/motion/scaffold';
import { HOIST_AT, getState, setState, type MotionEngineApi } from './motion-api';

gsap.registerPlugin(useGSAP, DrawSVGPlugin, SplitText);

const SVG_NS = 'http://www.w3.org/2000/svg';
/** Sequence length (§7.5): 1.6 s, shortened to 1.1 s on mobile. */
const DURATION = 1.6;
const MOBILE_DURATION = 1.1;
/** Scrub sections strike their scaffold over the last part of the pin. */
const SCRUB_STRIKE_FROM = 0.85;
/** Paint order of the scaffold parts, back to front. */
const PART_ORDER: PartKind[] = [
  'plates',
  'standard',
  'ledger',
  'transoms',
  'brace',
  'board',
  'coupler',
];

type Parts = Record<PartKind, SVGPathElement[]>;

interface Running {
  tl: gsap.core.Timeline;
  /** Removes what the sequence added to the DOM (scaffold, cables, split label). */
  dispose(): void;
}

interface Pinned {
  strike?: gsap.core.Timeline;
  progress: number;
  cleanup(): void;
}

/** Builds the scaffold SVG for a section from its current size. */
function drawScaffold(section: HTMLElement, layer: HTMLElement): Parts {
  const density = (section.dataset.density as Density | undefined) ?? 'normal';
  const plan = planScaffold(section.clientWidth, section.clientHeight, density);
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'build-scaffold');
  svg.setAttribute('viewBox', `0 0 ${plan.width} ${plan.height}`);
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('focusable', 'false');

  const parts = Object.fromEntries(PART_ORDER.map((k) => [k, []])) as unknown as Parts;
  const groups = new Map<PartKind, SVGGElement>();
  for (const kind of PART_ORDER) {
    const g = document.createElementNS(SVG_NS, 'g');
    g.setAttribute('class', `scaffold-${kind}`);
    groups.set(kind, g);
  }
  // Bottom-up, then left to right: the order the scaffold goes up in.
  const ordered = [...plan.parts].sort(
    (a, b) => (a.level ?? 0) - (b.level ?? 0) || (a.col ?? 0) - (b.col ?? 0),
  );
  for (const part of ordered) {
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', part.d);
    groups.get(part.kind)!.append(path);
    parts[part.kind].push(path);
  }
  for (const kind of PART_ORDER) {
    const g = groups.get(kind)!;
    if (g.childNodes.length) svg.append(g);
  }
  layer.replaceChildren(svg);
  return parts;
}

/** Phase D: the scaffold comes down in reverse, faster. */
function addStrike(tl: gsap.core.Timeline, p: Parts, grid: Element | null, at: number) {
  tl.to(p.board, { x: 16, opacity: 0, duration: 0.15, stagger: { amount: 0.08, from: 'end' } }, at)
    .to(p.brace, { drawSVG: '0%', duration: 0.15, ease: 'power1.in' }, at + 0.05)
    .to([...p.coupler, ...p.transoms], { opacity: 0, duration: 0.12 }, at + 0.12)
    .to(
      p.ledger,
      {
        scaleX: 0,
        transformOrigin: '100% 50%',
        duration: 0.15,
        ease: 'power2.in',
        stagger: { amount: 0.1, from: 'end' },
      },
      at + 0.18,
    )
    .to(
      p.standard,
      { y: 24, opacity: 0, duration: 0.25, ease: 'power2.in', stagger: { amount: 0.12 } },
      at + 0.25,
    )
    .to(p.plates, { opacity: 0, duration: 0.15 }, at + 0.4);
  if (grid) tl.to(grid, { opacity: 0, duration: 0.3 }, at + 0.25);
  return tl;
}

/**
 * The GSAP half of the Construction Sequence (BUILD-PROMPT §7.5). Loaded on
 * demand by <MotionRuntime>, which decides when a section plays. useGSAP
 * reverts everything on unmount (route change); ScrollTriggers refresh on
 * resize and after fonts load.
 */
export default function MotionEngine({
  onReady,
}: {
  onReady: (api: MotionEngineApi | null) => void;
}) {
  const { contextSafe } = useGSAP();

  useEffect(() => {
    const running = new Map<HTMLElement, Running>();
    const pinned = new Map<HTMLElement, Pinned>();
    const preparing = new Set<HTMLElement>();
    let disposed = false;

    const play = contextSafe((section: HTMLElement) => {
      if (running.has(section) || getState(section) === 'done') return;
      setState(section, 'playing');

      const hoist = section.hasAttribute('data-hoist-content');
      const pin = pinned.get(section);
      const strike = section.hasAttribute('data-strike') && !pin;
      const mobile = window.matchMedia('(max-width: 767px)').matches;
      const layer = section.querySelector<HTMLElement>('[data-build-layer]');
      const grid = section.querySelector('.build-grid');
      const dimLines = section.querySelectorAll('.build-dim__line');
      const label = section.querySelector<HTMLElement>('[data-build-label]');
      const brackets = section.querySelector('.build-brackets');
      const blocks = Array.from(section.querySelectorAll<HTMLElement>('[data-hoist]')).filter(
        (el) => el.closest('[data-build]') === section,
      );
      const parts = layer ? drawScaffold(section, layer) : null;
      const split = label ? SplitText.create(label, { type: 'words,chars', aria: 'none' }) : null;
      const cables: HTMLElement[] = [];

      const tl = gsap.timeline({ defaults: { ease: 'power2.out' }, onComplete: complete });

      // A · Set-out: grid, dimension line, stage label typed in.
      if (grid) tl.fromTo(grid, { opacity: 0 }, { opacity: 1, duration: 0.25 }, 0);
      if (dimLines.length) {
        tl.fromTo(dimLines, { scaleX: 0 }, { scaleX: 1, duration: 0.25, ease: 'power2.inOut' }, 0);
      }
      if (label && split) {
        tl.set(label, { opacity: 1 }, 0).fromTo(
          split.chars,
          { opacity: 0 },
          { opacity: 1, duration: 0.01, ease: 'none', stagger: { amount: 0.22 } },
          0.02,
        );
      }

      // B · Scaffold up: standards rise, ledgers snap across, braces draw,
      // boards slide in, couplers pop.
      if (parts) {
        tl.fromTo(parts.plates, { opacity: 0 }, { opacity: 1, duration: 0.1 }, 0.15)
          .fromTo(
            parts.standard,
            { scaleY: 0, transformOrigin: '50% 100%' },
            { scaleY: 1, duration: 0.3, ease: 'power3.out', stagger: { amount: 0.2 } },
            0.15,
          )
          .fromTo(
            parts.ledger,
            { scaleX: 0, transformOrigin: '0% 50%' },
            { scaleX: 1, duration: 0.18, ease: 'power3.out', stagger: { amount: 0.2 } },
            0.3,
          )
          .fromTo(
            parts.brace,
            { drawSVG: '0%' },
            { drawSVG: '100%', duration: 0.2, ease: 'none', stagger: { amount: 0.15 } },
            0.38,
          )
          .fromTo(
            parts.transoms,
            { opacity: 0 },
            { opacity: 1, duration: 0.1, stagger: { amount: 0.15 } },
            0.42,
          )
          .fromTo(
            parts.board,
            { x: -16, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.2, stagger: { amount: 0.12 } },
            0.48,
          )
          .fromTo(
            parts.coupler,
            { scale: 0, transformOrigin: '50% 50%' },
            { scale: 1, duration: 0.14, ease: 'back.out(3)', stagger: { amount: 0.18 } },
            HOIST_AT,
          );
      }

      // C · Hoist: blocks rise 32 px with a short settle (≈ 2 % overshoot),
      // heading → text → cards; a crane cable leads the main heading.
      if (hoist && blocks.length) {
        tl.fromTo(
          blocks,
          { y: 32, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45, ease: 'back.out(0.75)', stagger: { amount: 0.15 } },
          HOIST_AT,
        );
        const sectionTop = section.getBoundingClientRect().top;
        for (const block of blocks.filter((b) => b.hasAttribute('data-hoist-cable'))) {
          const cable = document.createElement('span');
          cable.className = 'build-cable';
          cable.setAttribute('aria-hidden', 'true');
          cable.style.height = `${Math.max(0, block.getBoundingClientRect().top - sectionTop)}px`;
          block.prepend(cable);
          cables.push(cable);
          tl.fromTo(cable, { scaleY: 0 }, { scaleY: 1, duration: 0.15, ease: 'none' }, HOIST_AT).to(
            cable,
            { opacity: 0, duration: 0.15 },
            HOIST_AT + 0.3,
          );
        }
      }

      // D · Strike: everything comes down except the corner brackets and the
      // dimension line. Pinned sections strike with scroll instead.
      if (parts && strike) addStrike(tl, parts, grid, 1.05);
      if (brackets && section.hasAttribute('data-strike')) {
        tl.fromTo(brackets, { opacity: 0 }, { opacity: 1, duration: 0.3 }, pin ? 0.8 : 1.25);
      }

      if (mobile) tl.timeScale(DURATION / MOBILE_DURATION);

      function dispose() {
        if (strike) layer?.replaceChildren();
        split?.revert();
        cables.forEach((c) => c.remove());
      }

      function complete() {
        dispose();
        gsap.set([...blocks, ...dimLines, label, brackets].filter(Boolean), {
          clearProps: 'opacity,transform',
        });
        if (strike && grid) gsap.set(grid, { clearProps: 'opacity' });
        running.delete(section);
        setState(section, 'done');
        if (pin && parts) {
          pin.strike = addStrike(gsap.timeline({ paused: true }), parts, grid, 0);
          pin.strike.progress(strikeProgress(pin.progress));
        }
      }

      running.set(section, { tl, dispose });
    });

    function strikeProgress(progress: number) {
      return Math.min(1, Math.max(0, (progress - SCRUB_STRIKE_FROM) / (1 - SCRUB_STRIKE_FROM)));
    }

    /** Pins a scrub section (desktop) and ties its steps and strike to scroll. */
    const prepare = (section: HTMLElement) => {
      if (pinned.has(section) || preparing.has(section)) return;
      // Pinning inserts a spacer; doing that above or around the reader would
      // move the page under them. Only pin sections still below the viewport.
      if (section.getBoundingClientRect().top < window.innerHeight) return;
      preparing.add(section);
      import('gsap/ScrollTrigger').then(
        contextSafe(({ ScrollTrigger }: typeof import('gsap/ScrollTrigger')) => {
          preparing.delete(section);
          if (disposed || section.getBoundingClientRect().top < window.innerHeight) return;
          gsap.registerPlugin(ScrollTrigger);
          const steps = Number(section.dataset.steps) || 0;
          const stepEls = Array.from(section.querySelectorAll<HTMLElement>('[data-build-step]'));
          const mm = gsap.matchMedia();
          mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
            const state: Pinned = { progress: 0, cleanup: () => mm.revert() };
            pinned.set(section, state);
            let lastStep = -1;
            ScrollTrigger.create({
              trigger: section,
              start: 'top top',
              end: `+=${(Number(section.dataset.pin) || 3) * 100}%`,
              pin: true,
              anticipatePin: 1,
              onUpdate(self) {
                state.progress = self.progress;
                state.strike?.progress(strikeProgress(self.progress));
                const step = steps ? Math.min(steps - 1, Math.floor(self.progress * steps)) : -1;
                if (step !== lastStep) {
                  lastStep = step;
                  section.dataset.activeStep = String(step);
                  stepEls.forEach((el, i) =>
                    i === step
                      ? el.setAttribute('aria-current', 'step')
                      : el.removeAttribute('aria-current'),
                  );
                }
                section.dispatchEvent(
                  new CustomEvent('build:progress', { detail: { progress: self.progress, step } }),
                );
              },
            });
            return () => {
              pinned.delete(section);
              delete section.dataset.activeStep;
              stepEls.forEach((el) => el.removeAttribute('aria-current'));
            };
          });
          document.fonts?.ready.then(() => ScrollTrigger.refresh()).catch(() => {});
        }),
        () => preparing.delete(section),
      );
    };

    const api: MotionEngineApi = {
      play,
      finish(section) {
        const r = running.get(section);
        if (r) r.tl.progress(1);
        else setState(section, 'done');
      },
      prepare,
    };
    onReady(api);

    return () => {
      disposed = true;
      onReady(null);
      // Anything mid-sequence ends visible; useGSAP reverts the tweens.
      running.forEach((r, section) => {
        r.tl.kill();
        r.dispose();
        setState(section, 'done');
      });
      running.clear();
      pinned.forEach((p) => p.cleanup());
      pinned.clear();
    };
  }, [contextSafe, onReady]);

  return null;
}
