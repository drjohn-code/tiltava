'use client';

import { useEffect } from 'react';

const GLASS = '.glass, .glass-strong';

/**
 * Moves the sheen on liquid-glass surfaces with the pointer (globals.css reads
 * --mx/--my). Fine pointers only, one passive listener, at most one style
 * write per frame; without it the light simply rests at the top left.
 */
export function GlassLight() {
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    let last: { el: HTMLElement; x: number; y: number } | null = null;
    function onMove(e: PointerEvent) {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>(GLASS);
      if (!el) return;
      const r = el.getBoundingClientRect();
      last = { el, x: e.clientX - r.left, y: e.clientY - r.top };
      if (!raf)
        raf = requestAnimationFrame(() => {
          raf = 0;
          if (!last) return;
          last.el.style.setProperty('--mx', `${last.x}px`);
          last.el.style.setProperty('--my', `${last.y}px`);
        });
    }
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return null;
}
