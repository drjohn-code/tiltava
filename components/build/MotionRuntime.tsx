'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ENGINE_WAIT_MS, getState, setState, type MotionEngineApi } from './motion-api';

// GSAP and its plugins live in this chunk. It loads once the reader has
// started scrolling and a build section is within a viewport of the screen
// (on desktop, also for pinned sections), never as part of the initial load.
const MotionEngine = dynamic(() => import('./MotionEngine'), { ssr: false });

/** Sections whose top is above this fraction of the viewport were jumped to, not scrolled to. */
const JUMP_LINE = 0.5;
/** A section in view this long without reaching the 80 % trigger line starts anyway. */
const ENTER_DELAY_MS = 100;

/**
 * Orchestrates the scaffold reveal on one page (BUILD-PROMPT §7.5, §7.11).
 *
 * Content safety:
 *  - nothing happens without the `js-motion` class (reduced motion, `?motion=off`
 *    or the boot failsafe);
 *  - `motion-lite` swaps the sequence for a 200 ms CSS fade, without GSAP;
 *  - nothing animates before the reader first scrolls (or touches, or uses
 *    the keyboard): what's on screen until then counts as built, and GSAP
 *    stays out of the initial load;
 *  - a section starts when its top reaches 80 % of the viewport, or after
 *    100 ms in view, and the hoist starts 0.55 s in, so text shows within
 *    700 ms of the section entering the viewport;
 *  - if the engine isn't there 300 ms after a section needs it, the section
 *    is revealed without animation;
 *  - jumps skip to the final state: anchor links, keyboard focus, landing
 *    mid-section (find-in-page, restored scroll) and sections scrolled past.
 */
export function MotionRuntime() {
  const [load, setLoad] = useState(false);
  const engine = useRef<MotionEngineApi | null>(null);
  const queue = useRef<((api: MotionEngineApi) => void)[]>([]);

  const onReady = useCallback((api: MotionEngineApi | null) => {
    engine.current = api;
    if (api) queue.current.splice(0).forEach((fn) => fn(api));
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.add('motion-ready');
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-build]'));
    if (!sections.length) return;
    if (!html.classList.contains('js-motion')) {
      sections.forEach((s) => setState(s, 'done'));
      return;
    }
    const lite = html.classList.contains('motion-lite');
    const timers = new Map<HTMLElement, number>();
    const hoists = (s: HTMLElement) => s.hasAttribute('data-hoist-content');

    function withEngine(fn: (api: MotionEngineApi) => void) {
      if (engine.current) fn(engine.current);
      else {
        queue.current.push(fn);
        setLoad(true);
      }
    }

    function reveal(s: HTMLElement) {
      const state = getState(s);
      if (state === 'done') return;
      if (state === 'playing' && engine.current) engine.current.finish(s);
      else setState(s, 'done');
    }

    function play(s: HTMLElement) {
      if (lite) {
        setState(s, 'done'); // CSS fades the blocks in over 200 ms
        return;
      }
      setState(s, 'queued');
      // Hidden text waits at most ENGINE_WAIT_MS; a scaffold around visible
      // content (hoist off) can afford to wait longer for the engine.
      const wait = window.setTimeout(
        () => getState(s) === 'queued' && setState(s, 'done'),
        hoists(s) ? ENGINE_WAIT_MS : 2000,
      );
      withEngine((api) => {
        window.clearTimeout(wait);
        if (getState(s) === 'queued') api.play(s);
      });
    }

    function start(s: HTMLElement) {
      window.clearTimeout(timers.get(s));
      if (getState(s)) return;
      if (hoists(s) && s.getBoundingClientRect().top < window.innerHeight * JUMP_LINE) {
        setState(s, 'done');
        return;
      }
      play(s);
    }

    // Starts a section when its top crosses 80 % of the viewport.
    const trigger = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          trigger.unobserve(e.target);
          start(e.target as HTMLElement);
        }
      },
      { rootMargin: '0px 0px -20% 0px' },
    );
    // Starts a section that sits in view without reaching the trigger line.
    const enter = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const s = e.target as HTMLElement;
        window.clearTimeout(timers.get(s));
        if (e.isIntersecting && !getState(s)) {
          timers.set(
            s,
            window.setTimeout(() => start(s), ENTER_DELAY_MS),
          );
        }
      }
    });
    // Loads the engine a viewport ahead of the first section that needs it.
    const near = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting && !getState(e.target as HTMLElement))) {
          setLoad(true);
          near.disconnect();
        }
      },
      { rootMargin: '0px 0px 100% 0px' },
    );

    // Nothing below the fold needs the engine until the reader moves: the
    // observers (and with them the GSAP chunk) wait for the first scroll,
    // wheel, touch or key press. Until then, whatever is on screen counts as
    // built. This keeps GSAP out of the initial load (§2: initial JS ≤ 180 KB).
    const pending: HTMLElement[] = [];
    for (const s of sections) {
      if (getState(s)) continue; // set by the boot script: visible at load
      if (s.getBoundingClientRect().bottom <= 0) {
        setState(s, 'done'); // already scrolled past
        continue;
      }
      pending.push(s);
    }

    function settleVisible() {
      for (const s of pending) {
        if (getState(s) || s.getBoundingClientRect().top >= window.innerHeight) continue;
        // Content that never hides (hoist off, e.g. the 404) can still get its scaffold.
        if (hoists(s)) setState(s, 'done');
        else start(s);
      }
    }

    let observing = false;
    let idle = 0;
    const INTENT = ['scroll', 'wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
    function observe() {
      if (observing) return;
      observing = true;
      INTENT.forEach((type) => window.removeEventListener(type, observe));
      window.removeEventListener('resize', settleVisible);
      for (const s of pending) {
        if (getState(s)) continue;
        trigger.observe(s);
        enter.observe(s);
        if (!lite) near.observe(s);
      }
      // Pinned sections need their pin before the reader gets there (desktop only).
      const scrub = pending.filter((s) => s.dataset.build === 'scrub' && !getState(s));
      if (!lite && scrub.length && window.matchMedia('(min-width: 1024px)').matches) {
        const prepare = () => withEngine((api) => scrub.forEach((s) => api.prepare(s)));
        idle =
          typeof window.requestIdleCallback === 'function'
            ? window.requestIdleCallback(prepare, { timeout: 1000 })
            : window.setTimeout(prepare, 100);
      }
    }

    settleVisible();
    if (window.scrollY > 0 || window.location.hash) observe();
    else {
      INTENT.forEach((type) => window.addEventListener(type, observe, { passive: true }));
      window.addEventListener('resize', settleVisible);
    }

    function onFocus(event: FocusEvent) {
      const s = (event.target as Element | null)?.closest?.<HTMLElement>('[data-build]');
      if (s) reveal(s);
    }
    function onHash() {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const target = id ? document.getElementById(id) : null;
      const s = target?.closest<HTMLElement>('[data-build]');
      if (s) reveal(s);
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    function onPreference() {
      if (!reduced.matches) return;
      sections.forEach(reveal);
      html.classList.remove('js-motion', 'motion-lite');
    }

    document.addEventListener('focusin', onFocus);
    window.addEventListener('hashchange', onHash);
    reduced.addEventListener('change', onPreference);
    onHash();

    return () => {
      INTENT.forEach((type) => window.removeEventListener(type, observe));
      window.removeEventListener('resize', settleVisible);
      trigger.disconnect();
      enter.disconnect();
      near.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
      if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idle);
      window.clearTimeout(idle);
      document.removeEventListener('focusin', onFocus);
      window.removeEventListener('hashchange', onHash);
      reduced.removeEventListener('change', onPreference);
      queue.current = [];
    };
  }, []);

  return load ? <MotionEngine onReady={onReady} /> : null;
}
