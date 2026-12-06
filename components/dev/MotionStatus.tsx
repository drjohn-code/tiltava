'use client';

import { useEffect, useState } from 'react';
import { detectQuality, type QualityResult } from '@/components/three/quality';

type Level = 'full' | 'lite' | 'off';

function readLevel(): Level {
  const c = document.documentElement.classList;
  if (!c.contains('js-motion')) return 'off';
  return c.contains('motion-lite') ? 'lite' : 'full';
}

/** Development readout for /dev/motion: motion level, GPU tier, section states. */
export function MotionStatus() {
  const [level, setLevel] = useState<Level | null>(null);
  const [quality, setQuality] = useState<QualityResult | null>(null);
  const [states, setStates] = useState<string[]>([]);
  const [progress, setProgress] = useState<{ progress: number; step: number } | null>(null);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-build]'));
    const read = () => {
      setLevel(readLevel());
      setStates(sections.map((s) => `${s.id}: ${s.dataset.buildState ?? 'waiting'}`));
    };
    const frame = requestAnimationFrame(read);
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    sections.forEach((s) =>
      observer.observe(s, { attributes: true, attributeFilter: ['data-build-state'] }),
    );
    const onProgress = (e: Event) =>
      setProgress((e as CustomEvent<{ progress: number; step: number }>).detail);
    document.addEventListener('build:progress', onProgress, true);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener('build:progress', onProgress, true);
    };
  }, []);

  return (
    <div className="mt-8 grid gap-4 rounded-card border border-steel-3 p-5 font-mono text-small sm:grid-cols-2">
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
        <dt className="text-mist">Motion level</dt>
        <dd data-testid="motion-level">{level ?? '…'}</dd>
        <dt className="text-mist">3D tier</dt>
        <dd data-testid="gpu-tier">
          {quality
            ? `${quality.settings.tier} (GPU tier ${quality.gpuTier ?? 'none'}, ${quality.source}${quality.gpu ? `, ${quality.gpu}` : ''})`
            : 'not detected'}
        </dd>
        <dt className="text-mist">Pinned progress</dt>
        <dd>
          {progress ? `${Math.round(progress.progress * 100)} % · step ${progress.step + 1}` : '–'}
        </dd>
      </dl>
      <div>
        <ul className="space-y-0.5" aria-label="Section states">
          {states.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => detectQuality().then(setQuality)}
          className="mt-3 inline-flex min-h-11 items-center rounded-tag border-2 border-lime px-4 font-sans font-semibold"
        >
          Detect 3D tier
        </button>
      </div>
    </div>
  );
}
