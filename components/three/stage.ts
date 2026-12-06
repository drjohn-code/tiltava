/**
 * Shared WebGL stage for the 3D scenes.
 *
 * Quality: a procedural photo studio (dark cyclorama with softbox strips and
 * a ring light) lights the chrome and glass through image-based reflections,
 * so polished metal shows crisp highlights without downloading an HDRI. On
 * the high tier the frame renders through a multisampled HDR target with
 * bloom, so highlights glint; the medium tier renders directly with MSAA.
 *
 * The scene is drawn on the section's own background colour and the canvas
 * edges are feathered with a CSS mask (globals.css), so there is no visible
 * border against the page. The render loop runs only while the canvas is on
 * screen and the tab is visible.
 */
import {
  ACESFilmicToneMapping,
  BackSide,
  Color,
  DoubleSide,
  DirectionalLight,
  HalfFloatType,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  PMREMGenerator,
  PerspectiveCamera,
  PlaneGeometry,
  SRGBColorSpace,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  WebGLRenderTarget,
  WebGLRenderer,
} from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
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

/** A studio for reflections: cyclorama, softbox strips, a ring light. */
function studio(): Scene {
  const s = new Scene();
  const cyc = new Mesh(
    new SphereGeometry(30, 32, 16),
    new ShaderMaterial({
      side: BackSide,
      vertexShader:
        'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: /* glsl */ `varying vec3 vP;
        void main(){
          float h = vP.y * 0.5 + 0.5;
          // A studio sweep: a mid-grey floor bounce, a cool sky, a bright
          // horizon band, and tall strip lights all round that run from the
          // floor up. Chrome reflects what is below the horizon on its
          // vertical faces (the camera looks down), so the floor half needs
          // light too, or columns read black.
          vec3 c = mix(vec3(0.05, 0.065, 0.09), vec3(0.42, 0.5, 0.62), smoothstep(0.2, 1.0, h));
          c += vec3(0.9, 0.96, 1.0) * 1.1 * exp(-pow((h - 0.5) / 0.03, 2.0));
          float az = atan(vP.z, vP.x);
          float strips = pow(abs(sin(az * 5.0 + 0.4)), 90.0) + 0.5 * pow(abs(sin(az * 11.0)), 160.0);
          float band = smoothstep(0.12, 0.3, h) * (1.0 - smoothstep(0.8, 0.92, h));
          c += vec3(0.92, 0.97, 1.0) * 3.2 * strips * band;
          c *= 0.45 + 0.55 * pow(abs(sin(az * 2.0)), 2.0); // darker gaps between lights
          gl_FragColor = vec4(c, 1.0);
        }`,
    }),
  );
  s.add(cyc);
  const strip = (intensity: number, tint: string) =>
    new MeshBasicMaterial({ color: new Color(tint).multiplyScalar(intensity), side: DoubleSide });
  const softboxes: [number, number, number, number, number, number, number, string][] = [
    // w, h, x, y, z, rotY, intensity, tint
    [24, 1.6, 0, 14, 0, 0, 10, '#FFFFFF'],
    [3, 16, -16, 6, 6, 0, 9, '#EAF4FF'],
    [3, 16, 16, 6, -4, 0, 8, '#DDEBFF'],
    [18, 0.8, 0, 5, -18, 0, 6, '#9FD3FF'],
    [12, 2, 0, 3, 18, 0, 6, '#FFFFFF'],
  ];
  for (const [w, h, x, y, z, ry, k, tint] of softboxes) {
    const m = new Mesh(new PlaneGeometry(w, h), strip(k, tint));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    m.rotateZ(ry);
    s.add(m);
  }
  const ring = new Mesh(
    new TorusGeometry(4, 0.25, 8, 48),
    new MeshBasicMaterial({ color: new Color('#FFFFFF').multiplyScalar(6) }),
  );
  ring.position.set(10, 9, 14);
  ring.lookAt(0, 0, 0);
  s.add(ring);
  return s;
}

/** ACES filmic as three.js applies it (linear in, linear out). */
function aces(c: [number, number, number], exposure: number): [number, number, number] {
  const k = exposure / 0.6;
  const [r, g, b] = c.map((v) => v * k) as [number, number, number];
  const i = [
    0.59719 * r + 0.35458 * g + 0.04823 * b,
    0.076 * r + 0.90834 * g + 0.01566 * b,
    0.0284 * r + 0.13383 * g + 0.83777 * b,
  ];
  const f = i.map(
    (v) => (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.432951) + 0.238081),
  );
  const [x, y, z] = f as [number, number, number];
  return [
    Math.min(1, Math.max(0, 1.60475 * x - 0.53108 * y - 0.07367 * z)),
    Math.min(1, Math.max(0, -0.10208 * x + 1.10813 * y - 0.00605 * z)),
    Math.min(1, Math.max(0, -0.00327 * x - 0.07276 * y + 1.07602 * z)),
  ];
}

/** The colour that tone-maps back to `target`, by fixed-point iteration. */
function untoneAces(target: Color, exposure: number): Color {
  const want: [number, number, number] = [target.r, target.g, target.b];
  const x: [number, number, number] = [...want];
  for (let n = 0; n < 40; n++) {
    const got = aces(x, exposure);
    for (let i = 0; i < 3; i++) x[i] = Math.max(0, x[i]! + (want[i]! - got[i]!));
  }
  return new Color().setRGB(x[0], x[1], x[2]);
}

export function createStage(
  canvas: HTMLCanvasElement,
  settings: QualitySettings,
  opts: {
    fov: number;
    /** The section's background colour, drawn behind the scene. */
    background: string;
    frame: (time: number) => void;
    onFirstFrame?: () => void;
  },
): Stage {
  canvas.dataset.engine = ENGINE_MARK;
  const high = settings.tier === 'high';
  const renderer = new WebGLRenderer({
    canvas,
    antialias: !high, // the high tier multisamples its own render target
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, settings.dprMax));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;

  const scene = new Scene();
  const bg = new Color(opts.background);
  // The high tier tone-maps the whole frame in OutputPass, background
  // included, which would darken it against the page; pre-compensate.
  scene.background = high ? untoneAces(bg, renderer.toneMappingExposure) : bg;
  const pmrem = new PMREMGenerator(renderer);
  const room = studio();
  const env = pmrem.fromScene(room, 0.02).texture;
  scene.environment = env;
  room.traverse((o) => {
    if (o instanceof Mesh) {
      o.geometry.dispose();
      (o.material as { dispose(): void }).dispose();
    }
  });
  pmrem.dispose();

  scene.add(new HemisphereLight(0xcfe4ff, 0x0b1422, 0.5));
  const key = new DirectionalLight(0xffffff, 1.6);
  key.position.set(-7, 12, 9);
  const rim = new DirectionalLight(new Color('#7CC4FF'), 1.8);
  rim.position.set(8, 6, -9);
  scene.add(key, rim);

  const camera = new PerspectiveCamera(opts.fov, 1, 0.1, 200);

  let composer: EffectComposer | null = null;
  let bloom: UnrealBloomPass | null = null;
  if (high) {
    const target = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: 4 });
    composer = new EffectComposer(renderer, target);
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new Vector2(1, 1), 0.32, 0.22, 2.4);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }

  let aspect = 1;
  let raf = 0;
  let visible = true;
  let first = true;
  const start = performance.now();

  function frame(now: number) {
    raf = 0;
    opts.frame((now - start) / 1000);
    if (composer) composer.render();
    else renderer.render(scene, camera);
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
    composer?.setSize(w, h);
    bloom?.setSize(w, h);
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
      composer?.dispose();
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
