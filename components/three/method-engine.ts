/**
 * "How we build" in 3D (§7.6, MethodBuilding): the same capitol as the hero,
 * taken through the six stages by scroll progress q (0 → 1) while it turns:
 *
 *  0 Scan      a scan sheet sweeps across and reveals the point cloud
 *  1 Model     the wireframe draws itself; clash markers pulse
 *  2 Simulate  a thermal colour wash, warm at the base to cool at the dome
 *  3 Plan      the whole assembly plays as translucent ghosts, in order
 *  4 Build     polished metal and glass, the dome inside scaffolding
 *  5 Verify    the scaffold comes down; the drum and lantern light up
 */
import { Points } from 'three';
import { EMPTY, HEIGHT, WIDTH, createBuilding, type BuildState } from './building';
import type { QualitySettings } from './quality';
import { cloudMaterial, createStage } from './stage';

export interface MethodEngine {
  setProgress(q: number): void;
  dispose(): void;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const span = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const SITE = WIDTH / 2 + 1.5;

export function mountMethod(
  canvas: HTMLCanvasElement,
  opts: { settings: QualitySettings; onReady?: () => void },
): MethodEngine {
  let q = 0;

  const stage = createStage(canvas, opts.settings, {
    fov: 28,
    background: '#0F1B2D',
    frame: (time) => update(time),
    onFirstFrame: opts.onReady,
  });
  const { scene, camera } = stage;
  const building = createBuilding({
    pointCount: Math.round(4000 * opts.settings.instanceScale),
    detail: opts.settings.tier === 'high' ? 2 : 1,
  });
  scene.add(building.root);
  const cloudMat = cloudMaterial(stage.renderer.getPixelRatio());
  building.root.add(new Points(building.cloudGeo, cloudMat));

  const state: BuildState = { ...EMPTY };

  function update(time: number) {
    const s = Math.min(5.999, q * 6);
    const k = s - Math.floor(s);
    Object.assign(state, EMPTY);

    if (s < 1) {
      state.cloud = 1;
      state.scanX = -SITE + k * 2.3 * SITE;
    } else if (s < 2) {
      state.cloud = 1 - 0.6 * k;
      state.scanX = 99;
      state.wire = k * 1.15;
      state.wireOpacity = 0.9;
      state.markers = k > 0.35 ? 1 : 0;
    } else if (s < 3) {
      state.assembly = 1;
      state.look = 'heat';
      state.cloud = 0.25 * (1 - k);
      state.scanX = 99;
      state.wire = 1;
      state.wireOpacity = 0.3;
    } else if (s < 4) {
      state.look = 'ghost';
      state.assembly = k;
      state.wire = 1;
      state.wireOpacity = 0.22;
    } else if (s < 5) {
      state.assembly = 1;
      state.scaffold = span(k, 0, 0.3);
    } else {
      state.assembly = 1;
      state.scaffold = 1 - span(k, 0, 0.35);
      state.glow = span(k, 0.2, 0.9);
    }
    building.apply(state, time);
    cloudMat.uniforms.uScan!.value = state.scanX;
    cloudMat.uniforms.uFade!.value = state.cloud;
    cloudMat.uniforms.uTime!.value = time;

    building.root.rotation.y = -0.6 + 1.4 * q + 0.03 * Math.sin(time / 3);
    const deg = Math.PI / 180;
    const elevation = 16 * deg;
    const azimuth = 8 * deg;
    const radius = Math.max(24, (WIDTH + 3) / (0.5 * stage.aspect())) * 1.02;
    const ty = HEIGHT * 0.36;
    camera.position.set(
      radius * Math.cos(elevation) * Math.sin(azimuth),
      ty + radius * Math.sin(elevation),
      radius * Math.cos(elevation) * Math.cos(azimuth),
    );
    camera.lookAt(0, ty, 0);
  }

  return {
    setProgress(progress: number) {
      q = clamp01(progress);
      stage.invalidate();
    },
    dispose() {
      building.dispose();
      cloudMat.dispose();
      stage.dispose();
    },
  };
}
