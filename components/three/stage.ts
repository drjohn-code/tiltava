/**
 * Shared WebGL stage for the 3D scenes: renderer, a studio environment for
 * chrome and glass reflections, cool key and rim lights, sizing, and a render
 * loop that runs only while the canvas is on screen and the tab is visible.
 */
import {
  ACESFilmicToneMapping,
  Color,
  DirectionalLight,
  HemisphereLight,
  PMREMGenerator,
  PerspectiveCamera,
  SRGBColorSpace,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { QualitySettings } from './quality';

/** Marker string: lighthouse.budgets.cjs finds the 3D chunks by it. */
export const ENGINE_MARK = 'tiltava-3d-engine';

export interface Stage {
  scene: Scene;
  camera: PerspectiveCamera;
  renderer: WebGLRenderer;
  aspect(): number;
  invalidate(): void;
  dispose(): void;
}

export function createStage(
  canvas: HTMLCanvasElement,
  settings: QualitySettings,
  opts: { fov: number; frame: (time: number) => void; onFirstFrame?: () => void },
): Stage {
  canvas.dataset.engine = ENGINE_MARK;
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, settings.dprMax));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04).texture;
  scene.environment = env;
  room.dispose();
  pmrem.dispose();

  scene.add(new HemisphereLight(0xbfd9ff, 0x0b1422, 0.7));
  const key = new DirectionalLight(0xffffff, 1.5);
  key.position.set(-7, 12, 9);
  const rim = new DirectionalLight(new Color('#6FB7FF'), 1.4);
  rim.position.set(8, 6, -9);
  scene.add(key, rim);

  const camera = new PerspectiveCamera(opts.fov, 1, 0.1, 200);
  let aspect = 1;
  let raf = 0;
  let visible = true;
  let first = true;
  const start = performance.now();

  function frame(now: number) {
    raf = 0;
    opts.frame((now - start) / 1000);
    renderer.render(scene, camera);
    if (first) {
      first = false;
      opts.onFirstFrame?.();
    }
    if (visible && !document.hidden) raf = requestAnimationFrame(frame);
  }
  function invalidate() {
    if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
  }
  function resize() {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    aspect = w / h;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    invalidate();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  const io = new IntersectionObserver(([entry]) => {
    visible = Boolean(entry?.isIntersecting);
    invalidate();
  });
  io.observe(canvas);
  document.addEventListener('visibilitychange', invalidate);
  resize();

  return {
    scene,
    camera,
    renderer,
    aspect: () => aspect,
    invalidate,
    dispose() {
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', invalidate);
      env.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

/** Point-cloud material: points appear as the scan plane passes and shimmer. */
export function cloudMaterial(pixelRatio: number) {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uScan: { value: -99 },
      uFade: { value: 0 },
      uTime: { value: 0 },
      uSize: { value: 64 },
      uPixelRatio: { value: pixelRatio },
      uColor: { value: new Color('#BFE3FF') },
      uHot: { value: new Color('#FFFFFF') },
    },
    vertexShader: /* glsl */ `
      uniform float uScan; uniform float uFade; uniform float uTime;
      uniform float uSize; uniform float uPixelRatio;
      attribute float aSeed;
      varying float vAlpha; varying float vHot;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        float revealed = smoothstep(position.x - 0.05, position.x + 0.4, uScan);
        vHot = 1.0 - smoothstep(0.0, 0.6, abs(uScan - position.x));
        float shimmer = 0.65 + 0.35 * sin(uTime * 1.7 + aSeed * 40.0);
        vAlpha = revealed * uFade * shimmer;
        gl_PointSize = uSize * uPixelRatio * (1.0 + vHot) / -mv.z;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform vec3 uHot;
      varying float vAlpha; varying float vHot;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float d = dot(c, c);
        if (d > 0.25) discard;
        gl_FragColor = vec4(mix(uColor, uHot, vHot), vAlpha * (1.0 - d * 2.5));
        #include <colorspace_fragment>
      }`,
  });
}
