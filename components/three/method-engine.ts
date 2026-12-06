/**
 * "How we build" in 3D (§7.6, MethodBuilding): the same building as the
 * hero, taken through the six stages by scroll progress q (0 → 1):
 *
 *  0 Scan      a scan plane sweeps across and reveals the point cloud
 *  1 Model     the wireframe draws itself; clash markers pulse
 *  2 Simulate  the floors take a thermal colour wash, warm to cool
 *  3 Plan      parts appear in construction order, as translucent ghosts
 *  4 Build     real glass and chrome, inside scaffolding
 *  5 Verify    the scaffold comes down and the lights come on, floor by floor
 */
import {
  BufferAttribute,
  BufferGeometry,
  LineBasicMaterial,
  LineSegments,
  Points,
  Vector3,
} from 'three';
import { EMPTY, FLOORS, HEIGHT, createBuilding, type BuildState } from './building';
import type { QualitySettings } from './quality';
import { cloudMaterial, createStage } from './stage';

export interface MethodEngine {
  setProgress(q: number): void;
  dispose(): void;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const span = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const PLAZA = 6;

export function mountMethod(
  canvas: HTMLCanvasElement,
  opts: { settings: QualitySettings; onReady?: () => void },
): MethodEngine {
  let q = 0;
  const target = new Vector3(0, HEIGHT * 0.46, 0);

  const stage = createStage(canvas, opts.settings, {
    fov: 30,
    frame: (time) => update(time),
    onFirstFrame: opts.onReady,
  });
  const { scene, camera } = stage;
  const building = createBuilding({
    pointCount: Math.round(3600 * opts.settings.instanceScale),
    detail: opts.settings.tier === 'high' ? 2 : 1,
  });
  scene.add(building.root);

  const grid: number[] = [];
  for (let v = -PLAZA; v <= PLAZA + 1e-6; v += 0.5)
    grid.push(-PLAZA, 0, v, PLAZA, 0, v, v, 0, -PLAZA, v, 0, PLAZA);
  const gridGeo = new BufferGeometry();
  gridGeo.setAttribute('position', new BufferAttribute(new Float32Array(grid), 3));
  const gridMat = new LineBasicMaterial({ color: '#8FB8E0', transparent: true, opacity: 0.12 });
  scene.add(new LineSegments(gridGeo, gridMat));

  const cloudMat = cloudMaterial(stage.renderer.getPixelRatio());
  scene.add(new Points(building.cloudGeo, cloudMat));

  const state: BuildState = { ...EMPTY };
  const built = (s: BuildState) => {
    s.podium = s.columns = s.core = s.entab = s.dome = 1;
    s.floors = FLOORS;
  };

  function update(time: number) {
    const s = Math.min(5.999, q * 6);
    const k = s - Math.floor(s);
    Object.assign(state, EMPTY);

    if (s < 1) {
      state.cloud = 1;
      state.scanX = -PLAZA + k * 2.4 * PLAZA;
    } else if (s < 2) {
      state.cloud = 1 - 0.6 * k;
      state.scanX = 99;
      state.wire = k * 1.15;
      state.wireOpacity = 0.9;
      state.markers = k > 0.35 ? 1 : 0;
    } else if (s < 3) {
      built(state);
      state.look = 'heat';
      state.cloud = 0.25 * (1 - k);
      state.scanX = 99;
      state.wire = 1;
      state.wireOpacity = 0.35;
    } else if (s < 4) {
      state.look = 'ghost';
      state.podium = span(k, 0, 0.12);
      state.columns = span(k, 0.08, 0.25);
      state.core = span(k, 0.2, 0.32);
      state.entab = span(k, 0.28, 0.38);
      state.floors = FLOORS * span(k, 0.36, 0.86);
      state.dome = span(k, 0.84, 0.98);
      state.wire = 1;
      state.wireOpacity = 0.25;
    } else if (s < 5) {
      built(state);
      state.scaffold = span(k, 0, 0.3);
      state.lights = 0;
    } else {
      built(state);
      state.scaffold = 1 - span(k, 0, 0.35);
      state.lights = (FLOORS + 1) * span(k, 0.2, 0.95);
      state.uplights = span(k, 0.1, 0.5);
    }
    building.apply(state, time);
    cloudMat.uniforms.uScan!.value = state.scanX;
    cloudMat.uniforms.uFade!.value = state.cloud;
    cloudMat.uniforms.uTime!.value = time;

    const deg = Math.PI / 180;
    const azimuth = (30 + 55 * q + 2 * Math.sin(time / 3)) * deg;
    const elevation = 18 * deg;
    const radius = 31 / Math.min(1, stage.aspect() * 1.05);
    camera.position.set(
      radius * Math.cos(elevation) * Math.sin(azimuth),
      target.y + radius * Math.sin(elevation),
      radius * Math.cos(elevation) * Math.cos(azimuth),
    );
    camera.lookAt(target);
  }

  return {
    setProgress(progress: number) {
      q = clamp01(progress);
      stage.invalidate();
    },
    dispose() {
      building.dispose();
      gridGeo.dispose();
      gridMat.dispose();
      cloudMat.dispose();
      stage.dispose();
    },
  };
}
