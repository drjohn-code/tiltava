'use client';

import { useEffect } from 'react';
import { filledBlocks, readMeter, type MeterAnchor } from '@/lib/motion/meter';
import { formatMeterPercent } from '@/lib/motion/stages';

interface MeterStage {
  anchor: string;
  percent: number;
  name: string;
}

/** Top of a section in document coordinates. A pinned section is measured by its pin spacer. */
function documentTop(el: HTMLElement): number {
  const parent = el.parentElement;
  const box = parent?.classList.contains('pin-spacer') ? parent : el;
  return box.getBoundingClientRect().top + window.scrollY;
}

/**
 * Keeps the Build Meter in step with the scroll position. It writes straight
 * to the server-rendered DOM (no React state), once per animation frame and
 * only when the whole-number percentage or the stage changes.
 */
export function BuildMeterClient({ stages }: { stages: MeterStage[] }) {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('[data-build-meter]');
    if (!root) return;
    const percentEls = root.querySelectorAll<HTMLElement>('[data-meter-percent]');
    const stageEl = root.querySelector<HTMLElement>('[data-meter-stage]');
    const valueEls = root.querySelectorAll<HTMLElement>('[data-meter-value]');
    const blocks = Array.from(root.querySelectorAll<HTMLElement>('[data-meter-block]'));
    const links = Array.from(root.querySelectorAll<HTMLAnchorElement>('[data-meter-link]'));
    const sections = stages.map((s) => document.getElementById(s.anchor));

    let anchors: MeterAnchor[] = [];
    let maxScroll = 0;
    let last = { percent: -1, active: -2 };
    let frame = 0;

    function measure() {
      anchors = stages.flatMap((s, i) => {
        const el = sections[i];
        return el ? [{ percent: s.percent, top: documentTop(el) }] : [];
      });
      maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    }

    function render() {
      frame = 0;
      const reading = readMeter(window.scrollY, window.innerHeight, maxScroll, anchors);
      const percent = Math.round(reading.percent);
      if (percent === last.percent && reading.active === last.active) return;
      last = { percent, active: reading.active };

      const text = formatMeterPercent(percent);
      const stage = stages[Math.max(0, reading.active)];
      percentEls.forEach((el) => (el.textContent = text));
      if (stageEl && stage) stageEl.textContent = stage.name;
      valueEls.forEach((el) => {
        el.setAttribute('aria-valuenow', String(percent));
        if (stage) el.setAttribute('aria-valuetext', `${text} · ${stage.name}`);
      });
      root!.style.setProperty('--meter-p', String(percent / 100));

      const filled = filledBlocks(percent, blocks.length);
      blocks.forEach((block, i) => {
        const state = i < filled - 1 ? 'filled' : i === filled - 1 ? 'active' : '';
        if (block.dataset.state !== state) block.dataset.state = state;
      });
      links.forEach((link, i) => {
        if (i === reading.active) link.setAttribute('aria-current', 'step');
        else link.removeAttribute('aria-current');
      });
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(render);
    }

    function remeasure() {
      measure();
      last = { percent: -1, active: -2 };
      schedule();
    }

    measure();
    render();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', remeasure);
    // Content height changes (pin spacers, late fonts, images) move the sections.
    const observer = new ResizeObserver(remeasure);
    observer.observe(document.body);
    document.fonts?.ready.then(remeasure).catch(() => {});

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', remeasure);
      observer.disconnect();
    };
  }, [stages]);

  return null;
}
