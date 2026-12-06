/**
 * 3D quality tiers (BUILD-PROMPT §7.11).
 *
 * | Tier   | Detection                                              |
 * |--------|--------------------------------------------------------|
 * | high   | detect-gpu tier ≥ 2, desktop, no reduced motion        |
 * | medium | tier 1, or mobile with a good GPU                      |
 * | low    | tier 0, no WebGL, Save-Data on, or reduced motion      |
 *
 * Detection runs lazily (only when a page is about to mount a 3D scene), loads
 * detect-gpu as its own chunk and reads its benchmark data from this site
 * (`/gpu-benchmarks`, copied from the package at build time) instead of the
 * unpkg default, so no visitor data goes to a third party. The GPU tier is
 * cached for the session; the motion boot script also reads it, so a tier-0
 * device gets the light scaffold reveal on later pages.
 */
import { GPU_TIER_KEY } from '@/lib/motion/boot';

export type QualityTier = 'high' | 'medium' | 'low';

export interface QualitySettings {
  tier: QualityTier;
  /** Whether to mount WebGL at all; `false` means the static isometric SVG. */
  webgl: boolean;
  /** Upper bound for the canvas device-pixel ratio. */
  dprMax: number;
  shadows: boolean;
  /** Multiplier for instance counts (points, scaffold tubes, …). */
  instanceScale: number;
  /** Multiplier for scripted sequence length; 0 = no auto-playing sequence. */
  sequenceScale: number;
}

const SETTINGS: Record<QualityTier, QualitySettings> = {
  high: { tier: 'high', webgl: true, dprMax: 2, shadows: true, instanceScale: 1, sequenceScale: 1 },
  medium: {
    tier: 'medium',
    webgl: true,
    dprMax: 1.5,
    shadows: false,
    instanceScale: 0.5,
    sequenceScale: 0.7,
  },
  low: { tier: 'low', webgl: false, dprMax: 1, shadows: false, instanceScale: 0, sequenceScale: 0 },
};

export function settingsFor(tier: QualityTier): QualitySettings {
  return SETTINGS[tier];
}

export interface TierSignals {
  /** detect-gpu tier 0–3, or null when WebGL is unavailable or blocklisted. */
  gpuTier: number | null;
  isMobile: boolean;
  reducedMotion: boolean;
  saveData: boolean;
}

export function decideTier({
  gpuTier,
  isMobile,
  reducedMotion,
  saveData,
}: TierSignals): QualityTier {
  if (reducedMotion || saveData || gpuTier === null || gpuTier <= 0) return 'low';
  if (gpuTier === 1) return 'medium';
  return isMobile ? 'medium' : 'high';
}

export const GPU_BENCHMARKS_URL = '/gpu-benchmarks';

export interface QualityResult {
  settings: QualitySettings;
  /** The raw GPU tier (null without WebGL) and, when probed, the GPU name. */
  gpuTier: number | null;
  gpu?: string;
  source: 'preference' | 'cache' | 'probe';
}

function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

function saveDataOn() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return Boolean(connection?.saveData);
}

function coarsePointer() {
  return window.matchMedia?.('(pointer: coarse)').matches ?? false;
}

function readCache(): number | null | undefined {
  try {
    const raw = window.sessionStorage.getItem(GPU_TIER_KEY);
    if (raw === null) return undefined;
    return raw === 'none' ? null : Number(raw);
  } catch {
    return undefined;
  }
}

function writeCache(tier: number | null) {
  try {
    window.sessionStorage.setItem(GPU_TIER_KEY, tier === null ? 'none' : String(tier));
  } catch {
    // Storage blocked: detection simply runs again next time.
  }
}

let pending: Promise<QualityResult> | null = null;

/** Detects the 3D quality tier once per page load. Browser only. */
export function detectQuality(): Promise<QualityResult> {
  pending ??= detect();
  return pending;
}

async function detect(): Promise<QualityResult> {
  const reducedMotion = prefersReducedMotion();
  const saveData = saveDataOn();
  const isMobile = coarsePointer();
  if (reducedMotion || saveData) {
    return {
      settings: settingsFor('low'),
      gpuTier: null,
      source: 'preference',
    };
  }

  const cached = readCache();
  if (cached !== undefined) {
    const tier = decideTier({ gpuTier: cached, isMobile, reducedMotion, saveData });
    return { settings: settingsFor(tier), gpuTier: cached, source: 'cache' };
  }

  let gpuTier: number | null = null;
  let gpu: string | undefined;
  let mobile = isMobile;
  try {
    const { getGPUTier } = await import('detect-gpu');
    const result = await getGPUTier({ benchmarksURL: GPU_BENCHMARKS_URL });
    gpu = result.gpu;
    mobile = result.isMobile ?? isMobile;
    gpuTier =
      result.type === 'WEBGL_UNSUPPORTED' || result.type === 'BLOCKLISTED' ? null : result.tier;
  } catch {
    gpuTier = null;
  }
  writeCache(gpuTier);
  const tier = decideTier({ gpuTier, isMobile: mobile, reducedMotion, saveData });
  return { settings: settingsFor(tier), gpuTier, ...(gpu ? { gpu } : {}), source: 'probe' };
}
