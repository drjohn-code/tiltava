/**
 * Hero 3D scene, "Site survey, 0 %" (BUILD-PROMPT §7.4), rebuilt on
 * 2026-12-06: the Tiltava building (components/three/building.ts) in glass,
 * chrome and light.
 *
 *  - On load (about 3.5 s): survey grid, a laser-scan plane sweeps the plaza
 *    and reveals the point cloud of the whole building; the podium, the
 *    colonnade, the arched glass ground floor and the entablature go up, and
 *    the ground floor lights. What isn't built yet stays as point cloud.
 *  - Scrolling builds the rest, tied directly to the scroll position: glass
 *    floors with chrome fins, floor by floor with their lights, then the
 *    dome and its lantern. It is complete when the reader has scrolled 60 %
 *    of the hero, while the hero is still on screen.
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Points,
  Vector3,
} from 'three';
import { EMPTY, FLOORS, HEIGHT, createBuilding, easeOut, type BuildState } from './building';
import type { QualitySettings } from './quality';
import { cloudMaterial, createStage } from './stage';

export type HeroPhase = 'scan' | 'base' | 'floors' | 'done';

export interface HeroEngine {
  /** 0 → 1: share of the hero scrolled, relative to where the build must be complete. */
  setScroll(progress: number): void;
  dispose(): void;
}

interface Options {
  settings: QualitySettings;
  onPhase?: (phase: HeroPhase, info: { points: number; floor: number }) => void;
  onReady?: () => void;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const span = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const PLAZA = 6.5;

export function mountHero(canvas: HTMLCanvasElement, opts: Options): HeroEngine {
  const { settings } = opts;
  const pace = settings.sequenceScale || 1;
  let scroll = 0;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const target = new Vector3();

  const stage = createStage(canvas, settings, {
    fov: 30,
    frame: (time) => update(time),
    onFirstFrame: opts.onReady,
  });
  const { scene, camera } = stage;

  const building = createBuilding({
    pointCount: Math.round(4200 * settings.instanceScale),
    detail: settings.tier === 'high' ? 2 : 1,
  });
  scene.add(building.root);

  // Survey grid on the plaza.
  const grid: number[] = [];
  for (let v = -PLAZA; v <= PLAZA + 1e-6; v += 0.5)
    grid.push(-PLAZA, 0, v, PLAZA, 0, v, v, 0, -PLAZA, v, 0, PLAZA);
  const gridGeo = new BufferGeometry();
  gridGeo.setAttribute('position', new BufferAttribute(new Float32Array(grid), 3));
  const gridMat = new LineBasicMaterial({ color: '#8FB8E0', transparent: true, opacity: 0 });
  scene.add(new LineSegments(gridGeo, gridMat));

  // Point cloud and the scan plane that reveals it.
  const cloudMat = cloudMaterial(stage.renderer.getPixelRatio());
  scene.add(new Points(building.cloudGeo, cloudMat));
  const scanGroup = new Group();
  const scanMat = new MeshBasicMaterial({
    color: '#9FD8FF',
    transparent: true,
    opacity: 0,
    blending: AdditiveBlending,
    depthWrite: false,
    side: DoubleSide,
  });
  const scanPlane = new Mesh(new PlaneGeometry(PLAZA * 2, HEIGHT + 1), scanMat);
  scanPlane.rotation.y = Math.PI / 2;
  scanPlane.position.y = (HEIGHT + 1) / 2;
  scanGroup.add(scanPlane);
  scene.add(scanGroup);

  // Pointer parallax (desktop only).
  const fine = window.matchMedia('(pointer: fine)').matches;
  function onPointer(e: PointerEvent) {
    const r = canvas.getBoundingClientRect();
    pointer.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    pointer.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    stage.invalidate();
  }
  if (fine) window.addEventListener('pointermove', onPointer, { passive: true });

  let lastPhase: HeroPhase | null = null;
  let lastFloor = -1;
  const state: BuildState = { ...EMPTY };

  function update(time: number) {
    const t = time / pace;

    // Intro, on a clock: survey, scan, then the classical base.
    gridMat.opacity = 0.14 * easeOut(span(t, 0, 0.5));
    const s = span(t, 0.3, 1.7);
    const scanX = lerp(-PLAZA, PLAZA, s);
    scanGroup.position.x = scanX;
    scanMat.opacity = s > 0 && s < 1 ? 0.1 * Math.sin(Math.PI * s) : 0;
    state.scanX = s >= 1 ? 99 : scanX;
    state.podium = span(t, 1.3, 1.9);
    state.columns = span(t, 1.6, 2.6);
    state.core = span(t, 2.2, 2.9);
    state.entab = span(t, 2.6, 3.1);
    state.uplights = span(t, 2.9, 3.5);
    const groundLight = span(t, 3.0, 3.5);

    // Scroll, mapped directly: floors, their lights, then the dome.
    const p = scroll;
    state.floors = FLOORS * span(p, 0, 0.72);
    state.dome = span(p, 0.7, 0.88);
    state.lights = groundLight + FLOORS * span(p, 0.06, 0.8) + span(p, 0.86, 1);
    state.cloud = 0.9 * (1 - 0.8 * span(p, 0, 0.75)) * easeOut(span(t, 0.3, 0.8));
    building.apply(state, time);
    cloudMat.uniforms.uScan!.value = state.scanX;
    cloudMat.uniforms.uFade!.value = state.cloud;
    cloudMat.uniforms.uTime!.value = time;

    // Camera: frames the base first, then rises and pulls back with the
    // building. Scroll-driven parts follow the scroll exactly; only the
    // pointer parallax is smoothed.
    pointer.x += (pointer.tx - pointer.x) * 0.08;
    pointer.y += (pointer.ty - pointer.y) * 0.08;
    const grow = easeOut(span(p, 0, 0.9));
    const deg = Math.PI / 180;
    const azimuth =
      (38 + 14 * grow + 3 * Math.sin((time * 2 * Math.PI) / 18) + pointer.x * 2.5) * deg;
    const elevation = (16 + 8 * grow - pointer.y * 1.5) * deg;
    const fit = Math.min(1, stage.aspect() * 1.1);
    const radius = lerp(20, 31, grow) / fit;
    target.set(0, lerp(2.4, HEIGHT * 0.47, grow), 0);
    camera.position.set(
      target.x + radius * Math.cos(elevation) * Math.sin(azimuth),
      target.y + radius * Math.sin(elevation),
      target.z + radius * Math.cos(elevation) * Math.cos(azimuth),
    );
    camera.lookAt(target);

    // HUD phases.
    const phase: HeroPhase =
      s < 1 ? 'scan' : p <= 0.02 || state.floors < 0.05 ? 'base' : p < 0.98 ? 'floors' : 'done';
    const floor = Math.min(FLOORS, Math.ceil(state.floors - 0.05));
    if (phase !== lastPhase || floor !== lastFloor) {
      lastPhase = phase;
      lastFloor = floor;
      opts.onPhase?.(phase, { points: building.pointCount, floor });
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
      gridGeo.dispose();
      gridMat.dispose();
      cloudMat.dispose();
      scanPlane.geometry.dispose();
      scanMat.dispose();
      stage.dispose();
    },
  };
}
