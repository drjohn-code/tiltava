/**
 * Hero 3D scene, "Site survey, 0 %" (BUILD-PROMPT §7.4). Plain three.js,
 * loaded as its own chunk by <HeroScene /> only after the page has loaded,
 * when the browser is idle and the GPU tier allows it.
 *
 * Sequence (about 4 s at full quality):
 *  1. The survey grid and stakes appear on an empty plot.
 *  2. An amber laser-scan plane sweeps across and reveals a point cloud of
 *     the building to come.
 *  3. The structure goes up storey by storey: columns rise, beams span,
 *     slabs drop into place, and the point cloud dims behind it.
 *  4. The five Tiltava blocks drop in one by one; the amber block lands last.
 *  5. Idle: a slow ±6° orbit, a shimmering point cloud, mouse parallax.
 * Scrolling through the hero then closes the building in: glazing and lit
 * windows, floor by floor.
 */
import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  EdgesGeometry,
  Group,
  HemisphereLight,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  RingGeometry,
  SRGBColorSpace,
  Scene,
  ShaderMaterial,
  ShadowMaterial,
  Vector3,
  WebGLRenderer,
  type Material,
} from 'three';
import type { QualitySettings } from './quality';

export type HeroPhase = 'scan' | 'structure' | 'logo' | 'idle';

export interface HeroEngine {
  /** 0 → 1 over the hero's height: closes the building in. */
  setScroll(progress: number): void;
  dispose(): void;
}

interface Options {
  settings: QualitySettings;
  onPhase?: (phase: HeroPhase, pointCount: number) => void;
  onReady?: () => void;
}

// ── Brand colours (§6.1) ────────────────────────────────────────────────
const LINE = '#C9D2DE';
const AMBER = '#E9A23B';
const STONE = '#EEE9DF';
const FRAME = '#9DAAC0';
const SLAB = '#B4C0D0';
const GLASS = '#3A4E6B';

// ── Layout (1 unit = one logo block) ────────────────────────────────────
const PLOT = 4.5; // half-size of the plot
const STOREY = 1.3;
const LEVELS = 3;
const COL_X = [-3.2, -0.7, 1.8];
const COL_Z = [-3.4, -2.2, -1.0];
/** The T: five unit blocks at (x, level), the amber one last (§6.4). */
const T_Z = 1.9;
const BLOCKS: { x: number; y: number; amber?: boolean }[] = [
  { x: 0, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: 2 },
  { x: -1, y: 2 },
  { x: 1, y: 2, amber: true },
];

// ── Timeline (seconds at full quality) ──────────────────────────────────
const T_GRID = [0, 0.5];
const T_SCAN = [0.35, 1.55];
const T_BUILD = [1.35, 2.95];
const T_LOGO = [2.75, 4.15];
const BLOCK_DROP = 0.42;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const span = (t: number, [a, b]: number[]) => clamp01((t - a!) / (b! - a!));
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** Height above the target while a block drops: falls, then a small settle. */
function dropOffset(t: number): number {
  if (t <= 0) return 1;
  if (t < 0.7) {
    const u = t / 0.7;
    return 1 - u * u;
  }
  const u = Math.min(1, (t - 0.7) / 0.3);
  return 0.05 * Math.sin(Math.PI * u) * (1 - u);
}

/** Small deterministic PRNG so the point cloud is the same on every visit. */
function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Points on the building to come: slabs, columns, beams and façades. */
function samplePointCloud(count: number): { positions: Float32Array; seeds: Float32Array } {
  const rand = rng(7);
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  const x0 = COL_X[0]!;
  const x1 = COL_X[COL_X.length - 1]!;
  const z0 = COL_Z[0]!;
  const z1 = COL_Z[COL_Z.length - 1]!;
  const top = LEVELS * STOREY;
  for (let i = 0; i < count; i++) {
    const r = rand();
    let x: number;
    let y: number;
    let z: number;
    if (r < 0.3) {
      // slab surfaces
      x = x0 + rand() * (x1 - x0);
      z = z0 + rand() * (z1 - z0);
      y = STOREY * (1 + Math.floor(rand() * LEVELS));
    } else if (r < 0.5) {
      // columns
      x = COL_X[Math.floor(rand() * COL_X.length)]!;
      z = COL_Z[Math.floor(rand() * COL_Z.length)]!;
      y = rand() * top;
    } else if (r < 0.85) {
      // the two façades facing the camera
      if (rand() < 0.5) {
        x = x0 + rand() * (x1 - x0);
        z = z1;
      } else {
        x = x1;
        z = z0 + rand() * (z1 - z0);
      }
      y = rand() * top;
    } else {
      // terrain around the building
      x = (rand() * 2 - 1) * PLOT;
      z = (rand() * 2 - 1) * PLOT;
      y = 0.01;
    }
    positions.set([x, y, z], i * 3);
    seeds[i] = rand();
  }
  return { positions, seeds };
}

export function mountHero(canvas: HTMLCanvasElement, opts: Options): HeroEngine {
  const { settings } = opts;
  const pointCount = Math.round(3200 * settings.instanceScale);
  const pace = settings.sequenceScale || 1;

  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, settings.dprMax));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  if (settings.shadows) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFSoftShadowMap;
  }

  const scene = new Scene();
  const camera = new PerspectiveCamera(22, 1, 0.1, 100);
  const target = new Vector3(-0.4, 1.7, -0.7);

  // ── Light: soft sky, one sun from the upper left (§6.5) ───────────────
  scene.add(new HemisphereLight(0xf5f2ec, 0x1b2a40, 1.4));
  const sun = new DirectionalLight(0xffffff, 2.2);
  sun.position.set(-6, 11, 7);
  if (settings.shadows) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    const cam = sun.shadow.camera;
    cam.left = -7;
    cam.right = 7;
    cam.top = 7;
    cam.bottom = -7;
    sun.shadow.bias = -0.0005;
  }
  scene.add(sun);

  const disposables: { dispose(): void }[] = [];
  const track = <T extends { dispose(): void }>(x: T) => {
    disposables.push(x);
    return x;
  };

  // ── Ground: shadow catcher, survey grid, plot outline, stakes ─────────
  if (settings.shadows) {
    const ground = new Mesh(
      track(new PlaneGeometry(PLOT * 2, PLOT * 2)),
      track(new ShadowMaterial({ opacity: 0.35 })),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);
  }

  const gridPositions: number[] = [];
  for (let v = -PLOT; v <= PLOT + 1e-6; v += 0.5) {
    gridPositions.push(-PLOT, 0, v, PLOT, 0, v, v, 0, -PLOT, v, 0, PLOT);
  }
  const gridGeo = track(new BufferGeometry());
  gridGeo.setAttribute('position', new BufferAttribute(new Float32Array(gridPositions), 3));
  const gridMat = track(new LineBasicMaterial({ color: LINE, transparent: true, opacity: 0 }));
  scene.add(new LineSegments(gridGeo, gridMat));

  const outlineGeo = track(new BufferGeometry());
  const P = PLOT;
  outlineGeo.setAttribute(
    'position',
    new BufferAttribute(
      new Float32Array([
        -P,
        0,
        -P,
        P,
        0,
        -P,
        P,
        0,
        -P,
        P,
        0,
        P,
        P,
        0,
        P,
        -P,
        0,
        P,
        -P,
        0,
        P,
        -P,
        0,
        -P,
      ]),
      3,
    ),
  );
  const outlineMat = track(new LineBasicMaterial({ color: LINE, transparent: true, opacity: 0 }));
  scene.add(new LineSegments(outlineGeo, outlineMat));

  const stakeGeo = track(new BoxGeometry(0.03, 0.7, 0.03));
  const capGeo = track(new BoxGeometry(0.12, 0.12, 0.12));
  const stakeMat = track(new MeshBasicMaterial({ color: LINE, transparent: true, opacity: 0 }));
  const capMat = track(new MeshBasicMaterial({ color: AMBER, transparent: true, opacity: 0 }));
  for (const [sx, sz] of [
    [-P, -P],
    [P, -P],
    [P, P],
    [-P, P],
  ] as const) {
    const stake = new Mesh(stakeGeo, stakeMat);
    stake.position.set(sx, 0.35, sz);
    const cap = new Mesh(capGeo, capMat);
    cap.position.set(sx, 0.72, sz);
    scene.add(stake, cap);
  }

  // ── Laser scan: a translucent amber plane with a bright foot line ─────
  const scanGroup = new Group();
  const scanPlane = new Mesh(
    track(new PlaneGeometry(PLOT * 2, 5)),
    track(
      new MeshBasicMaterial({
        color: AMBER,
        transparent: true,
        opacity: 0,
        side: DoubleSide,
        blending: AdditiveBlending,
        depthWrite: false,
      }),
    ),
  );
  scanPlane.rotation.y = Math.PI / 2;
  scanPlane.position.y = 2.5;
  const scanFootGeo = track(new BufferGeometry());
  scanFootGeo.setAttribute(
    'position',
    new BufferAttribute(new Float32Array([0, 0.02, -P, 0, 0.02, P]), 3),
  );
  const scanFootMat = track(new LineBasicMaterial({ color: AMBER, transparent: true, opacity: 0 }));
  scanGroup.add(scanPlane, new LineSegments(scanFootGeo, scanFootMat));
  scene.add(scanGroup);

  // ── Point cloud ────────────────────────────────────────────────────────
  const cloud = samplePointCloud(pointCount);
  const cloudGeo = track(new BufferGeometry());
  cloudGeo.setAttribute('position', new BufferAttribute(cloud.positions, 3));
  cloudGeo.setAttribute('aSeed', new BufferAttribute(cloud.seeds, 1));
  const cloudMat = track(
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uScan: { value: -PLOT - 1 },
        uFade: { value: 1 },
        uTime: { value: 0 },
        uSize: { value: 70 },
        uPixelRatio: { value: renderer.getPixelRatio() },
        uColor: { value: new Color(LINE) },
        uHot: { value: new Color(AMBER) },
      },
      vertexShader: /* glsl */ `
        uniform float uScan; uniform float uFade; uniform float uTime;
        uniform float uSize; uniform float uPixelRatio;
        attribute float aSeed;
        varying float vAlpha; varying float vHot;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          float revealed = smoothstep(position.x - 0.05, position.x + 0.35, uScan);
          vHot = 1.0 - smoothstep(0.0, 0.7, abs(uScan - position.x));
          float shimmer = 0.7 + 0.3 * sin(uTime * 1.6 + aSeed * 40.0);
          vAlpha = revealed * uFade * shimmer;
          gl_PointSize = uSize * uPixelRatio * (1.0 + vHot) / -mv.z;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor; uniform vec3 uHot;
        varying float vAlpha; varying float vHot;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          if (dot(c, c) > 0.25) discard;
          gl_FragColor = vec4(mix(uColor, uHot, vHot), vAlpha);
          #include <colorspace_fragment>
        }`,
    }),
  );
  scene.add(new Points(cloudGeo, cloudMat));

  // ── Structure: columns, beams and slabs (instanced) ───────────────────
  const frameMat = track(
    new MeshStandardMaterial({ color: FRAME, roughness: 0.75, metalness: 0.1 }),
  );
  const unit = track(new BoxGeometry(1, 1, 1));
  const columnCount = COL_X.length * COL_Z.length * LEVELS;
  const columns = new InstancedMesh(unit, frameMat, columnCount);
  const beamSpecs: { level: number; from: Vector3; to: Vector3 }[] = [];
  for (let level = 1; level <= LEVELS; level++) {
    const y = level * STOREY - 0.06;
    for (const z of COL_Z)
      for (let i = 0; i < COL_X.length - 1; i++)
        beamSpecs.push({
          level,
          from: new Vector3(COL_X[i]!, y, z),
          to: new Vector3(COL_X[i + 1]!, y, z),
        });
    for (const x of COL_X)
      for (let i = 0; i < COL_Z.length - 1; i++)
        beamSpecs.push({
          level,
          from: new Vector3(x, y, COL_Z[i]!),
          to: new Vector3(x, y, COL_Z[i + 1]!),
        });
  }
  const beams = new InstancedMesh(unit, frameMat, beamSpecs.length);
  columns.castShadow = beams.castShadow = settings.shadows;
  scene.add(columns, beams);

  const slabMat = track(
    new MeshStandardMaterial({ color: SLAB, roughness: 0.9, transparent: true, opacity: 0 }),
  );
  const slabW = COL_X[COL_X.length - 1]! - COL_X[0]! + 0.5;
  const slabD = COL_Z[COL_Z.length - 1]! - COL_Z[0]! + 0.5;
  const slabGeo = track(new BoxGeometry(slabW, 0.1, slabD));
  const slabs: Mesh[] = [];
  for (let level = 1; level <= LEVELS; level++) {
    const slab = new Mesh(slabGeo, slabMat.clone());
    track(slab.material as Material);
    slab.position.set(
      (COL_X[0]! + COL_X[COL_X.length - 1]!) / 2,
      level * STOREY,
      (COL_Z[0]! + COL_Z[COL_Z.length - 1]!) / 2,
    );
    slab.visible = false;
    slab.castShadow = slab.receiveShadow = settings.shadows;
    slabs.push(slab);
    scene.add(slab);
  }

  // ── Envelope for the scroll hand-off: glazing and lit window bands ────
  const glassMat = track(
    new MeshStandardMaterial({
      color: GLASS,
      roughness: 0.25,
      metalness: 0.2,
      transparent: true,
      opacity: 0,
    }),
  );
  const lightMat = track(
    new MeshBasicMaterial({
      color: AMBER,
      transparent: true,
      opacity: 0,
      blending: AdditiveBlending,
      depthWrite: false,
    }),
  );
  const glazing: Mesh[] = [];
  const windows: { mesh: Mesh; order: number }[] = [];
  const frontZ = COL_Z[COL_Z.length - 1]! + 0.02;
  const sideX = COL_X[COL_X.length - 1]! + 0.02;
  for (let level = 0; level < LEVELS; level++) {
    const y = level * STOREY + STOREY / 2;
    const front = new Mesh(track(new PlaneGeometry(slabW - 0.5, STOREY - 0.14)), glassMat);
    front.position.set((COL_X[0]! + COL_X[COL_X.length - 1]!) / 2, y, frontZ);
    const side = new Mesh(track(new PlaneGeometry(slabD - 0.5, STOREY - 0.14)), glassMat);
    side.rotation.y = Math.PI / 2;
    side.position.set(sideX, y, (COL_Z[0]! + COL_Z[COL_Z.length - 1]!) / 2);
    glazing.push(front, side);
    scene.add(front, side);
    for (let i = 0; i < COL_X.length - 1; i++) {
      const w = new Mesh(track(new PlaneGeometry(1.6, 0.42)), lightMat.clone());
      track(w.material as Material);
      w.position.set((COL_X[i]! + COL_X[i + 1]!) / 2, y, frontZ + 0.01);
      windows.push({ mesh: w, order: level * 4 + i });
      scene.add(w);
    }
    for (let i = 0; i < COL_Z.length - 1; i++) {
      const w = new Mesh(track(new PlaneGeometry(0.9, 0.42)), lightMat.clone());
      track(w.material as Material);
      w.rotation.y = Math.PI / 2;
      w.position.set(sideX + 0.01, y, (COL_Z[i]! + COL_Z[i + 1]!) / 2);
      windows.push({ mesh: w, order: level * 4 + 2 + i });
      scene.add(w);
    }
  }

  // ── The Tiltava blocks ─────────────────────────────────────────────────
  const blockGeo = track(new BoxGeometry(0.97, 0.97, 0.97));
  const edgeGeo = track(new EdgesGeometry(blockGeo));
  const stoneMat = track(new MeshStandardMaterial({ color: STONE, roughness: 0.85 }));
  const amberMat = track(
    new MeshStandardMaterial({
      color: AMBER,
      roughness: 0.7,
      emissive: AMBER,
      emissiveIntensity: 0,
    }),
  );
  const edgeMat = track(
    new LineBasicMaterial({ color: 0x0f1b2d, transparent: true, opacity: 0.18 }),
  );
  const blocks = BLOCKS.map((b) => {
    const mesh = new Mesh(blockGeo, b.amber ? amberMat : stoneMat);
    mesh.add(new LineSegments(edgeGeo, edgeMat));
    mesh.castShadow = mesh.receiveShadow = settings.shadows;
    mesh.visible = false;
    scene.add(mesh);
    return { mesh, home: new Vector3(b.x, b.y + 0.5, T_Z) };
  });

  // Landing ring under the amber block.
  const ring = new Mesh(
    track(new RingGeometry(0.4, 0.46, 48)),
    track(
      new MeshBasicMaterial({
        color: AMBER,
        transparent: true,
        opacity: 0,
        side: DoubleSide,
        depthWrite: false,
      }),
    ),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(0, 0.02, T_Z);
  scene.add(ring);

  // ── Sizing ─────────────────────────────────────────────────────────────
  let aspect = 1;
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

  // ── Camera: near-isometric, with idle orbit, parallax and scroll ──────
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  function onPointer(e: PointerEvent) {
    const r = canvas.getBoundingClientRect();
    pointer.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    pointer.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    invalidate();
  }
  if (finePointer) window.addEventListener('pointermove', onPointer, { passive: true });

  let scroll = 0;
  const m = new Matrix4();
  const tmp = new Vector3();

  function placeCamera(time: number) {
    pointer.x += (pointer.tx - pointer.x) * 0.06;
    pointer.y += (pointer.ty - pointer.y) * 0.06;
    const deg = Math.PI / 180;
    const azimuth =
      (42 + 6 * Math.sin((time * 2 * Math.PI) / 16) + pointer.x * 2.5 + scroll * 14) * deg;
    const elevation = (30 - pointer.y * 1.5 - scroll * 4) * deg;
    const radius = 27 / Math.min(1, aspect * 1.05);
    camera.position.set(
      target.x + radius * Math.cos(elevation) * Math.sin(azimuth),
      target.y + radius * Math.sin(elevation),
      target.z + radius * Math.cos(elevation) * Math.cos(azimuth),
    );
    camera.lookAt(target);
  }

  // ── Frame update for sequence time t (seconds) ─────────────────────────
  let lastPhase: HeroPhase | null = null;
  function phase(p: HeroPhase) {
    if (p !== lastPhase) {
      lastPhase = p;
      opts.onPhase?.(p, pointCount);
    }
  }

  function update(t: number, time: number) {
    // 1. Grid and stakes.
    const g = easeOut(span(t, T_GRID));
    gridMat.opacity = 0.16 * g;
    outlineMat.opacity = 0.45 * g;
    stakeMat.opacity = 0.6 * g;
    capMat.opacity = g;

    // 2. Scan sweep and the point cloud it reveals.
    const s = span(t, T_SCAN);
    const scanX = -PLOT - 0.6 + easeInOut(s) * (PLOT * 2 + 1.2);
    scanGroup.position.x = scanX;
    const scanVisible = s > 0 && s < 1 ? Math.sin(Math.PI * s) : 0;
    (scanPlane.material as MeshBasicMaterial).opacity = 0.16 * scanVisible;
    scanFootMat.opacity = scanVisible;
    cloudMat.uniforms.uScan!.value = s >= 1 ? PLOT + 2 : scanX;
    cloudMat.uniforms.uTime!.value = time;
    if (s > 0 && s < 1) phase('scan');

    // 3. Structure, storey by storey.
    const b = span(t, T_BUILD);
    if (b > 0 && b < 1) phase('structure');
    const perLevel = 1 / LEVELS;
    let ci = 0;
    for (let level = 0; level < LEVELS; level++) {
      const lp = clamp01((b - level * perLevel) / perLevel);
      const rise = easeOut(clamp01(lp / 0.55));
      for (const x of COL_X)
        for (const z of COL_Z) {
          const h = Math.max(0.0001, STOREY * rise);
          m.makeScale(0.16, h, 0.16).setPosition(x, level * STOREY + h / 2, z);
          columns.setMatrixAt(ci++, m);
        }
      const slab = slabs[level]!;
      const sp = easeOut(clamp01((lp - 0.6) / 0.4));
      slab.visible = sp > 0;
      slab.position.y = (level + 1) * STOREY + (1 - sp) * 0.8;
      (slab.material as MeshStandardMaterial).opacity = 0.85 * sp;
    }
    columns.instanceMatrix.needsUpdate = true;
    beamSpecs.forEach((spec, i) => {
      const lp = clamp01((b - (spec.level - 1) * perLevel) / perLevel);
      const e = easeOut(clamp01((lp - 0.35) / 0.4));
      const len = spec.from.distanceTo(spec.to) * Math.max(0.0001, e);
      tmp.subVectors(spec.to, spec.from).normalize();
      const alongX = Math.abs(tmp.x) > 0.5;
      m.makeScale(alongX ? len : 0.12, 0.12, alongX ? 0.12 : len).setPosition(
        spec.from.x + tmp.x * (len / 2),
        spec.from.y,
        spec.from.z + tmp.z * (len / 2),
      );
      beams.setMatrixAt(i, m);
    });
    beams.instanceMatrix.needsUpdate = true;
    // The cloud steps back once the structure stands.
    cloudMat.uniforms.uFade!.value = 1 - 0.65 * easeOut(b);

    // 4. The blocks drop in; the amber one last.
    const l = t - T_LOGO[0]!;
    const step = (T_LOGO[1]! - T_LOGO[0]! - BLOCK_DROP) / (blocks.length - 1);
    blocks.forEach((block, i) => {
      const bt = (l - i * step) / BLOCK_DROP;
      block.mesh.visible = bt > 0;
      block.mesh.position.copy(block.home);
      block.mesh.position.y += 5.5 * dropOffset(bt);
    });
    if (l > 0 && t < T_LOGO[1]!) phase('logo');
    const landed = (l - (blocks.length - 1) * step) / BLOCK_DROP - 0.7;
    const ringT = clamp01(landed / 0.9);
    const ringMat = ring.material as MeshBasicMaterial;
    ringMat.opacity = ringT > 0 && ringT < 1 ? 0.9 * (1 - ringT) : 0;
    ring.scale.setScalar(1 + ringT * 2.4);
    amberMat.emissiveIntensity = ringT > 0 && ringT < 1 ? 0.6 * (1 - ringT) : 0;
    if (t >= T_LOGO[1]!) phase('idle');

    // Scroll hand-off: glazing, then windows light up floor by floor.
    for (const glass of glazing) glass.visible = scroll > 0.01;
    glassMat.opacity = 0.55 * easeOut(clamp01(scroll / 0.5));
    for (const w of windows) {
      const on = clamp01((scroll - 0.25 - w.order * 0.045) / 0.12);
      (w.mesh.material as MeshBasicMaterial).opacity = 0.75 * on;
      w.mesh.visible = on > 0;
    }
  }

  // ── Render loop: only while visible and the tab is shown ──────────────
  const start = performance.now();
  // Long enough for the amber block's landing ring to fade out completely.
  const total = T_LOGO[1]! + 1.4;
  let raf = 0;
  let visible = true;
  let first = true;
  function frame(now: number) {
    raf = 0;
    const time = (now - start) / 1000;
    const t = time / pace;
    update(Math.min(t, total), time);
    placeCamera(time);
    renderer.render(scene, camera);
    if (first) {
      first = false;
      opts.onReady?.();
    }
    if (visible && !document.hidden) raf = requestAnimationFrame(frame);
  }
  function invalidate() {
    if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
  }
  const io = new IntersectionObserver(([entry]) => {
    visible = Boolean(entry?.isIntersecting);
    invalidate();
  });
  io.observe(canvas);
  const onVisibility = () => invalidate();
  document.addEventListener('visibilitychange', onVisibility);
  resize();

  return {
    setScroll(progress: number) {
      scroll = clamp01(progress);
      invalidate();
    },
    dispose() {
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onPointer);
      columns.dispose();
      beams.dispose();
      for (const d of disposables) d.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
