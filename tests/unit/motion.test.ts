import { describe, expect, it } from 'vitest';
import { decideTier, settingsFor } from '@/components/three/quality';
import { GPU_TIER_KEY, MOTION_BOOT_SCRIPT, MOTION_FAILSAFE_MS } from '@/lib/motion/boot';
import { filledBlocks, readMeter, METER_REFERENCE } from '@/lib/motion/meter';
import {
  BAY_MAX,
  BAY_MIN,
  LIFT_MAX,
  LIFT_MIN,
  MAX_ELEMENTS,
  planScaffold,
  type Density,
} from '@/lib/motion/scaffold';
import { formatMeterPercent, stageNumber, STAGES } from '@/lib/motion/stages';
import en from '@/messages/en.json';
import lt from '@/messages/lt.json';

describe('stages (§7.2)', () => {
  it('runs from site survey at 0 % to handover at 100 %', () => {
    expect(STAGES.map((s) => s.percent)).toEqual([0, 15, 35, 55, 70, 85, 100]);
    expect(stageNumber('survey')).toBe('00');
    expect(stageNumber('foundation')).toBe('01');
    expect(stageNumber('handover')).toBe('06');
  });

  it('formats the meter readout with three digits', () => {
    expect(formatMeterPercent(35)).toBe('035 %');
    expect(formatMeterPercent(0)).toBe('000 %');
    expect(formatMeterPercent(100)).toBe('100 %');
    expect(formatMeterPercent(140)).toBe('100 %');
    expect(formatMeterPercent(14.6)).toBe('015 %');
  });

  it('has the §7.2 stage names in both languages', () => {
    expect(en.stages.systems).toBe('Systems');
    expect(lt.stages.systems).toBe('Inžinerinės sistemos');
    expect(lt.stages.handover).toBe('Perdavimas');
    expect(lt.meter.label).toBe('Statybos eiga');
    expect(en.meter.nav).toBe('Build stages');
  });
});

describe('scaffold plan (§7.5)', () => {
  const sizes: [number, number][] = [
    [375, 600],
    [390, 1400],
    [768, 900],
    [1024, 700],
    [1280, 900],
    [1440, 1100],
    [1920, 1200],
    [1920, 2400],
    [2560, 1600],
    [1920, 8000],
  ];
  const densities: Density[] = ['light', 'normal', 'dense'];

  it('never needs more than 250 SVG elements', () => {
    for (const [w, h] of sizes) {
      for (const d of densities) {
        const plan = planScaffold(w, h, d);
        expect(plan.elementCount, `${w}×${h} ${d}`).toBeLessThanOrEqual(MAX_ELEMENTS);
      }
    }
  });

  it('keeps bays at 120–160 px and lifts at 90–120 px', () => {
    for (const [w, h] of sizes) {
      for (const d of densities) {
        const plan = planScaffold(w, h, d);
        expect(plan.bay).toBeGreaterThanOrEqual(BAY_MIN);
        expect(plan.bay).toBeLessThanOrEqual(BAY_MAX);
        expect(plan.lift).toBeGreaterThanOrEqual(LIFT_MIN);
        expect(plan.lift).toBeLessThanOrEqual(LIFT_MAX);
        // The scaffold fits inside the section.
        expect(plan.left).toBeGreaterThanOrEqual(0);
        expect(plan.bays * plan.bay).toBeLessThanOrEqual(w);
      }
    }
  });

  it('gets denser with density', () => {
    const light = planScaffold(1440, 900, 'light');
    const dense = planScaffold(1440, 900, 'dense');
    expect(dense.bays).toBeGreaterThan(light.bays);
    expect(dense.levels).toBeGreaterThan(light.levels);
  });

  it('has every part the spec names, with couplers at every joint', () => {
    const plan = planScaffold(1280, 900, 'normal');
    const count = (kind: string) => plan.parts.filter((p) => p.kind === kind).length;
    expect(count('standard')).toBe(plan.bays + 1);
    expect(count('ledger')).toBe(plan.levels);
    expect(count('transoms')).toBe(plan.levels);
    expect(count('plates')).toBe(1);
    expect(plan.grouped.couplers).toBe(false);
    expect(count('coupler')).toBe((plan.bays + 1) * plan.levels);
    // Braces in every third bay (0, 3, 6, …), one per lift.
    const braceCols = new Set(plan.parts.filter((p) => p.kind === 'brace').map((p) => p.col));
    expect([...braceCols].every((c) => c! % 3 === 0)).toBe(true);
    expect(count('brace')).toBe(Math.ceil(plan.bays / 3) * plan.levels);
    // Boards on alternate lifts only.
    const boardLevels = new Set(plan.parts.filter((p) => p.kind === 'board').map((p) => p.level));
    expect([...boardLevels].every((l) => l! % 2 === 0)).toBe(true);
  });

  it('merges parts for large sections instead of dropping them', () => {
    const plan = planScaffold(1920, 2400, 'dense');
    expect(plan.grouped.couplers).toBe(true);
    const coupler = plan.parts.find((p) => p.kind === 'coupler')!;
    // One path per lift holds a dot for every standard.
    expect(coupler.d.match(/a/g)!.length).toBe((plan.bays + 1) * 2);
  });

  it('is deterministic', () => {
    expect(planScaffold(1111, 777, 'normal')).toEqual(planScaffold(1111, 777, 'normal'));
  });

  it('copes with tiny and empty sections', () => {
    expect(() => planScaffold(0, 0)).not.toThrow();
    expect(planScaffold(100, 80).elementCount).toBeLessThanOrEqual(MAX_ELEMENTS);
  });
});

describe('build meter (§7.3)', () => {
  const vh = 800;
  const ref = vh * METER_REFERENCE;
  const anchors = [
    { percent: 0, top: 0 },
    { percent: 15, top: 1000 },
    { percent: 35, top: 2000 },
    { percent: 100, top: 3000 },
  ];
  const maxScroll = 4000;

  it('reads 0 % at the top', () => {
    expect(readMeter(0, vh, maxScroll, anchors)).toEqual({ percent: 0, active: 0 });
  });

  it('reaches each stage when its section top meets the reference line', () => {
    expect(readMeter(1000 - ref, vh, maxScroll, anchors)).toEqual({ percent: 15, active: 1 });
    expect(readMeter(2000 - ref, vh, maxScroll, anchors)).toEqual({ percent: 35, active: 2 });
  });

  it('interpolates between stages', () => {
    const mid = readMeter(1500 - ref, vh, maxScroll, anchors);
    expect(mid.active).toBe(1);
    expect(mid.percent).toBeCloseTo(25);
  });

  it('is monotonic', () => {
    let previous = -1;
    for (let y = 0; y <= maxScroll; y += 37) {
      const { percent } = readMeter(y, vh, maxScroll, anchors);
      expect(percent).toBeGreaterThanOrEqual(previous);
      previous = percent;
    }
  });

  it('reaches 100 % at the bottom even when the last section is short', () => {
    // The page can only scroll to 2500: the 100 % section never meets the line.
    const short = 2500;
    expect(readMeter(short, vh, short, anchors)).toEqual({ percent: 100, active: 3 });
    expect(readMeter(short - 200, vh, short, anchors).percent).toBeLessThan(100);
  });

  it('fills blocks bottom-up with one active block', () => {
    expect(filledBlocks(0)).toBe(0);
    expect(filledBlocks(1)).toBe(1);
    expect(filledBlocks(35)).toBe(7);
    expect(filledBlocks(100)).toBe(20);
  });
});

/** Runs the inline boot script against a fake browser. */
function boot(env: {
  reducedMotion?: boolean;
  saveData?: boolean;
  deviceMemory?: number;
  cores?: number;
  gpuTier?: string | null;
  search?: string;
}) {
  const classes = new Set<string>();
  const timers: (() => void)[] = [];
  const listeners: Record<string, () => void> = {};
  const sections = [
    { top: 300, attrs: {} as Record<string, string> },
    { top: 1200, attrs: {} as Record<string, string> },
  ];
  const document = {
    documentElement: {
      classList: {
        add: (...c: string[]) => c.forEach((x) => classes.add(x)),
        remove: (...c: string[]) => c.forEach((x) => classes.delete(x)),
        contains: (c: string) => classes.has(c),
      },
    },
    addEventListener: (type: string, fn: () => void) => (listeners[type] = fn),
    querySelectorAll: () =>
      sections.map((s) => ({
        getBoundingClientRect: () => ({ top: s.top }),
        setAttribute: (k: string, v: string) => (s.attrs[k] = v),
      })),
  };
  const window = {
    innerHeight: 800,
    matchMedia: (q: string) => ({ matches: q.includes('reduce') && Boolean(env.reducedMotion) }),
  };
  const navigator = {
    connection: { saveData: Boolean(env.saveData) },
    deviceMemory: env.deviceMemory ?? 8,
    hardwareConcurrency: env.cores ?? 8,
  };
  const sessionStorage = {
    getItem: (k: string) => (k === GPU_TIER_KEY ? (env.gpuTier ?? null) : null),
  };
  const location = { search: env.search ?? '' };
  const setTimeout = (fn: () => void, ms: number) => {
    expect(ms).toBe(MOTION_FAILSAFE_MS);
    timers.push(fn);
  };
  new Function(
    'document',
    'window',
    'navigator',
    'sessionStorage',
    'location',
    'setTimeout',
    MOTION_BOOT_SCRIPT,
  )(document, window, navigator, sessionStorage, location, setTimeout);
  return { classes, timers, listeners, sections };
}

describe('motion boot script (§7.5, §7.11)', () => {
  it('marks JavaScript and allows motion by default', () => {
    const { classes } = boot({});
    expect([...classes].sort()).toEqual(['js', 'js-motion']);
  });

  it('never allows motion with reduced motion', () => {
    const { classes, timers } = boot({ reducedMotion: true });
    expect([...classes]).toEqual(['js']);
    expect(timers).toHaveLength(0);
  });

  it('chooses the light tier for Save-Data, weak devices and GPU tier 0', () => {
    expect(boot({ saveData: true }).classes.has('motion-lite')).toBe(true);
    expect(boot({ deviceMemory: 2 }).classes.has('motion-lite')).toBe(true);
    expect(boot({ cores: 2 }).classes.has('motion-lite')).toBe(true);
    expect(boot({ gpuTier: '0' }).classes.has('motion-lite')).toBe(true);
    expect(boot({ gpuTier: '2' }).classes.has('motion-lite')).toBe(false);
  });

  it('can be overridden with ?motion=', () => {
    expect([...boot({ search: '?motion=off' }).classes]).toEqual(['js']);
    expect(boot({ search: '?motion=lite' }).classes.has('motion-lite')).toBe(true);
    const full = boot({ search: '?a=1&motion=full', reducedMotion: true, saveData: true });
    expect(full.classes.has('js-motion')).toBe(true);
    expect(full.classes.has('motion-lite')).toBe(false);
  });

  it('drops motion again if the runtime never starts', () => {
    const { classes, timers } = boot({ saveData: true });
    timers.forEach((fn) => fn());
    expect([...classes]).toEqual(['js']);
  });

  it('keeps motion once the runtime has started', () => {
    const { classes, timers } = boot({});
    classes.add('motion-ready');
    timers.forEach((fn) => fn());
    expect(classes.has('js-motion')).toBe(true);
  });

  it('treats sections on screen at load as already built', () => {
    const { listeners, sections } = boot({});
    listeners.DOMContentLoaded!();
    expect(sections[0]!.attrs['data-build-state']).toBe('done');
    expect(sections[1]!.attrs['data-build-state']).toBeUndefined();
  });
});

describe('3D quality tiers (§7.11)', () => {
  const base = { gpuTier: 2, isMobile: false, reducedMotion: false, saveData: false };

  it('maps the spec table', () => {
    expect(decideTier(base)).toBe('high');
    expect(decideTier({ ...base, gpuTier: 3 })).toBe('high');
    expect(decideTier({ ...base, gpuTier: 1 })).toBe('medium');
    expect(decideTier({ ...base, isMobile: true })).toBe('medium');
    expect(decideTier({ ...base, gpuTier: 0 })).toBe('low');
    expect(decideTier({ ...base, gpuTier: null })).toBe('low');
    expect(decideTier({ ...base, saveData: true })).toBe('low');
    expect(decideTier({ ...base, reducedMotion: true })).toBe('low');
  });

  it('caps DPR and drops shadows below high', () => {
    expect(settingsFor('high')).toMatchObject({ webgl: true, dprMax: 2, shadows: true });
    expect(settingsFor('medium')).toMatchObject({ webgl: true, dprMax: 1.5, shadows: false });
    expect(settingsFor('low')).toMatchObject({ webgl: false, sequenceScale: 0 });
  });
});
