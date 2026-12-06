/**
 * Hero 3D scene, "Site survey, 0 %" (BUILD-PROMPT §7.4): the Tiltava capitol
 * (components/three/building.ts) in polished metal and glass.
 *
 *  - On load: a scan sweeps the site and reveals the point cloud of the whole
 *    building, and the terrace rises. What isn't built yet stays as points.
 *  - Scrolling assembles the rest, tied directly to the scroll position,
 *    while the building turns: the wings slide in, the columns rise, the
 *    pediment folds up, the drum descends and its columns converge, the dome
 *    folds closed and the lantern lands. Complete before the hero leaves.
 *
 * There is no ground plane or grid: only a soft shadow that fades out, so the
 * scene has no edge against the page.
 */
import {
  AdditiveBlending,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Points,
  Vector3,
} from 'three';
import { EMPTY, HEIGHT, WIDTH, createBuilding, easeOut, type BuildState } from './building';
import type { QualitySettings } from './quality';
import { cloudMaterial, createStage } from './stage';

export type HeroPhase = 'scan' | 'base' | 'columns' | 'dome' | 'done';

export interface HeroEngine {
  /** 0 → 1: progress through the hero's scroll range. */
  setScroll(progress: number): void;
  dispose(): void;
}

interface Options {
  settings: QualitySettings;
  onPhase?: (phase: HeroPhase, info: { points: number }) => void;
  onReady?: () => void;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const span = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const SITE = WIDTH / 2 + 1.5;

export function mountHero(canvas: HTMLCanvasElement, opts: Options): HeroEngine {
  const { settings } = opts;
  const pace = settings.sequenceScale || 1;
  let scroll = 0;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const target = new Vector3(0, HEIGHT * 0.36, 0);

  const stage = createStage(canvas, settings, {
    fov: 28,
    background: '#0F1B2D',
    frame: (time) => update(time),
    onFirstFrame: opts.onReady,
  });
  const { scene, camera } = stage;

  const building = createBuilding({
    pointCount: Math.round(4800 * settings.instanceScale),
    detail: settings.tier === 'high' ? 2 : 1,
  });
  scene.add(building.root);

  const cloudMat = cloudMaterial(stage.renderer.getPixelRatio());
  const cloud = new Points(building.cloudGeo, cloudMat);
  building.root.add(cloud);

  // The scan: a thin sheet of light that sweeps the site once.
  const scanMat = new MeshBasicMaterial({
    color: '#9FD8FF',
    transparent: true,
    opacity: 0,
    blending: AdditiveBlending,
    depthWrite: false,
    side: DoubleSide,
  });
  const scanPlane = new Mesh(new PlaneGeometry(9, HEIGHT + 1), scanMat);
  scanPlane.rotation.y = Math.PI / 2;
  scanPlane.position.y = (HEIGHT + 1) / 2;
  building.root.add(scanPlane);

  const fine = window.matchMedia('(pointer: fine)').matches;
  function onPointer(e: PointerEvent) {
    const r = canvas.getBoundingClientRect();
    pointer.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    pointer.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    stage.invalidate();
  }
  if (fine) window.addEventListener('pointermove', onPointer, { passive: true });

  let lastPhase: HeroPhase | null = null;
  const state: BuildState = { ...EMPTY };

  function update(time: number) {
    const t = time / pace;
    const p = scroll;

    // Intro on a clock: the scan, then the terrace.
    const s = span(t, 0.2, 1.6);
    const scanX = lerp(-SITE, SITE, s);
    scanPlane.position.x = scanX;
    scanMat.opacity = s > 0 && s < 1 ? 0.08 * Math.sin(Math.PI * s) : 0;
    state.scanX = s >= 1 ? 99 : scanX;
    const intro = 0.1 * easeOut(span(t, 1.2, 2.2));

    // Scroll assembles the rest, directly.
    state.assembly = Math.max(intro, 0.1 + 0.9 * p);
    state.cloud = 0.85 * (1 - span(state.assembly, 0.1, 0.95)) * easeOut(span(t, 0.2, 0.7));
    state.glow = span(p, 0.88, 1);
    building.apply(state, time);
    cloudMat.uniforms.uScan!.value = state.scanX;
    cloudMat.uniforms.uFade!.value = state.cloud;
    cloudMat.uniforms.uTime!.value = time;

    // The building turns with the scroll; a slow sway when idle.
    building.root.rotation.y = -0.55 + 1.2 * p + 0.04 * Math.sin(time / 3);

    pointer.x += (pointer.tx - pointer.x) * 0.08;
    pointer.y += (pointer.ty - pointer.y) * 0.08;
    const deg = Math.PI / 180;
    const azimuth = (8 + pointer.x * 2.5) * deg;
    const elevation = (15 - pointer.y * 1.5) * deg;
    const aspect = stage.aspect();
    const radius = Math.max(23, (WIDTH + 3) / (0.5 * aspect)) * 1.02;
    camera.position.set(
      target.x + radius * Math.cos(elevation) * Math.sin(azimuth),
      target.y + radius * Math.sin(elevation),
      target.z + radius * Math.cos(elevation) * Math.cos(azimuth),
    );
    camera.lookAt(target);

    const a = state.assembly;
    const phase: HeroPhase =
      s < 1 ? 'scan' : a < 0.2 ? 'base' : a < 0.5 ? 'columns' : a < 0.97 ? 'dome' : 'done';
    if (phase !== lastPhase) {
      lastPhase = phase;
      opts.onPhase?.(phase, { points: building.pointCount });
    }
  }

  return {
    setScroll(progress: number) {
      scroll = clamp01(progress);
      stage.invalidate();
    },
    dispose() {
      window.removeEventListener('pointermove', onPointer);
      building.dispose();
      cloudMat.dispose();
      scanPlane.geometry.dispose();
      scanMat.dispose();
      stage.dispose();
    },
  };
}
