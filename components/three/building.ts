/**
 * The Tiltava building, shared by the hero and "How we build": classical
 * forms in modern materials. A stepped podium (stylobate) carries a chrome
 * colonnade around an arched glass ground floor, an entablature and cornice,
 * seven glass floors with chrome fins (setting back after the fourth), and a
 * glass dome with chrome ribs and a lit lantern, after the Roman Pantheon.
 *
 * Every part is built once; scenes drive it through `apply(state)`.
 */
import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  type Material,
} from 'three';

// ── Dimensions (1 unit ≈ 3 m) ───────────────────────────────────────────
export const W = 6;
export const D = 4;
const STEP = 0.15;
const STEPS = 3;
export const PODIUM = STEP * STEPS;
const COL_BASE = 0.12;
const COL_SHAFT = 2.4;
const COL_CAP = 0.14;
const COL_TOP = PODIUM + COL_BASE + COL_SHAFT + COL_CAP;
const ENTAB = 0.28;
const CORNICE = 0.1;
export const BASE_TOP = COL_TOP + ENTAB + CORNICE;
export const FLOOR_H = 0.9;
export const FLOORS = 7;
const SETBACK_FROM = 4;
export const TOWER_TOP = BASE_TOP + FLOORS * FLOOR_H;
const DOME_R = 1.15;
const DRUM_H = 0.45;
export const HEIGHT = TOWER_TOP + DRUM_H + DOME_R + 0.4;

function floorSize(i: number): [number, number] {
  return i < SETBACK_FROM ? [W - 0.4, D - 0.4] : [W - 1.6, D - 1.2];
}

// ── Palette: glass, chrome, cool light ──────────────────────────────────
export const COLORS = {
  chrome: '#C9D3DF',
  darkMetal: '#2A3646',
  glass: '#4F8FC4',
  light: '#A8D6FF',
  wire: '#8FD3FF',
  cloud: '#BFE3FF',
  ghost: '#5FB8FF',
  marker: '#E9A23B',
};

export interface BuildState {
  /** 0–1 each. */
  podium: number;
  columns: number;
  core: number;
  entab: number;
  /** 0–FLOORS, continuous: floor i grows while floors is between i and i + 1. */
  floors: number;
  dome: number;
  /** 0–FLOORS + 1: ground floor first, then each floor, lantern last. */
  lights: number;
  uplights: number;
  /** Point cloud: opacity, and the x of the scan plane that reveals it. */
  cloud: number;
  scanX: number;
  /** Wireframe drawn fraction, 0–1, and its opacity. */
  wire: number;
  wireOpacity: number;
  scaffold: number;
  /** Clash markers, 0–1. */
  markers: number;
  look: 'real' | 'ghost' | 'heat';
}

export const EMPTY: BuildState = {
  podium: 0,
  columns: 0,
  core: 0,
  entab: 0,
  floors: 0,
  dome: 0,
  lights: 0,
  uplights: 0,
  cloud: 0,
  scanX: -99,
  wire: 0,
  wireOpacity: 0,
  scaffold: 0,
  markers: 0,
  look: 'real',
};

export const COMPLETE: BuildState = {
  ...EMPTY,
  podium: 1,
  columns: 1,
  core: 1,
  entab: 1,
  floors: FLOORS,
  dome: 1,
  lights: FLOORS + 1,
  uplights: 1,
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const easeOut = (t: number) => 1 - (1 - clamp01(t)) ** 3;

/** Small deterministic PRNG: the point cloud is the same on every visit. */
function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Column positions around the colonnade (peristyle). */
function columnPositions(): [number, number][] {
  const out: [number, number][] = [];
  const hx = W / 2 + 0.25;
  const hz = D / 2 + 0.25;
  const nx = 7;
  const nz = 5;
  for (let i = 0; i < nx; i++) {
    const x = -hx + (2 * hx * i) / (nx - 1);
    out.push([x, hz], [x, -hz]);
  }
  for (let j = 1; j < nz - 1; j++) {
    const z = -hz + (2 * hz * j) / (nz - 1);
    out.push([hx, z], [-hx, z]);
  }
  return out;
}

export function createBuilding(opts: { pointCount: number; detail: number }) {
  const root = new Group();
  const disposables: { dispose(): void }[] = [];
  const keep = <T extends { dispose(): void }>(x: T) => (disposables.push(x), x);
  const m = new Matrix4();

  // Materials
  const chrome = keep(
    new MeshStandardMaterial({
      color: COLORS.chrome,
      metalness: 1,
      roughness: 0.12,
      envMapIntensity: 1.7,
    }),
  );
  const darkMetal = keep(
    new MeshStandardMaterial({ color: COLORS.darkMetal, metalness: 0.85, roughness: 0.3 }),
  );
  const glass = keep(
    new MeshPhysicalMaterial({
      color: COLORS.glass,
      metalness: 0.15,
      roughness: 0.04,
      transparent: true,
      opacity: 0.46,
      envMapIntensity: 2.2,
      clearcoat: 1,
      depthWrite: false,
      side: DoubleSide,
    }),
  );
  const ghost = keep(
    new MeshBasicMaterial({
      color: COLORS.ghost,
      transparent: true,
      opacity: 0.16,
      blending: AdditiveBlending,
      depthWrite: false,
    }),
  );
  const heat = Array.from({ length: FLOORS + 1 }, (_, i) => {
    // Thermal ramp: warmer at the bottom where the podium loses most heat.
    const c = new Color('#FF7A3D').lerp(new Color('#3D8BFF'), i / FLOORS);
    return keep(
      new MeshBasicMaterial({ color: c, transparent: true, opacity: 0.45, depthWrite: false }),
    );
  });

  const parts: { mesh: Mesh | InstancedMesh; real: Material; heatIndex?: number }[] = [];
  const add = <T extends Mesh | InstancedMesh>(mesh: T, real: Material, heatIndex?: number) => {
    parts.push({ mesh, real, heatIndex });
    root.add(mesh);
    return mesh;
  };

  // ── Plaza ───────────────────────────────────────────────────────────
  const plaza = new Mesh(
    keep(new CircleGeometry(6.2, 64)),
    keep(new MeshStandardMaterial({ color: '#08101C', metalness: 0.35, roughness: 0.55 })),
  );
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.y = -0.005;
  root.add(plaza);

  // ── Podium: three steps ─────────────────────────────────────────────
  const steps = Array.from({ length: STEPS }, (_, i) => {
    const grow = 1.6 - i * 0.4;
    const mesh = add(
      new Mesh(keep(new BoxGeometry(W + grow, STEP, D + grow)), darkMetal),
      darkMetal,
      0,
    );
    return { mesh, y: STEP * i + STEP / 2 };
  });

  // ── Colonnade: base, shaft, capital (instanced) ─────────────────────
  const cols = columnPositions();
  const shaftGeo = keep(new CylinderGeometry(0.13, 0.15, 1, 20 * opts.detail));
  const blockGeo = keep(new BoxGeometry(1, 1, 1));
  const shafts = add(new InstancedMesh(shaftGeo, chrome, cols.length), chrome, 0);
  const bases = add(new InstancedMesh(blockGeo, chrome, cols.length), chrome, 0);
  const caps = add(new InstancedMesh(blockGeo, chrome, cols.length), chrome, 0);

  // ── Ground floor: glass core with arched openings ───────────────────
  const coreW = W - 0.5;
  const coreD = D - 0.5;
  const coreH = COL_TOP - PODIUM;
  const core = add(new Mesh(keep(new BoxGeometry(coreW, coreH, coreD)), glass), glass, 0);
  const arches = new Group();
  const archR = 0.34;
  const archTorus = keep(new TorusGeometry(archR, 0.035, 8, 24, Math.PI));
  const archShape = new Shape();
  archShape.moveTo(-archR, 0);
  archShape.lineTo(-archR, -1.5);
  archShape.lineTo(archR, -1.5);
  archShape.lineTo(archR, 0);
  archShape.absarc(0, 0, archR, 0, Math.PI, false);
  const archGlass = keep(new ShapeGeometry(archShape, 12));
  const lightMat = keep(
    new MeshBasicMaterial({
      color: COLORS.light,
      transparent: true,
      opacity: 0,
      blending: AdditiveBlending,
      depthWrite: false,
      side: DoubleSide,
    }),
  );
  const archLights: Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const x = -coreW / 2 + 0.47 + i * ((coreW - 0.94) / 5);
    for (const side of [1, -1]) {
      const z = (side * coreD) / 2 + side * 0.01;
      const ring = new Mesh(archTorus, chrome);
      ring.position.set(x, PODIUM + 1.9, z);
      const pane = new Mesh(archGlass, lightMat.clone());
      keep(pane.material as Material);
      pane.position.set(x, PODIUM + 1.9, z + side * 0.005);
      if (side < 0) pane.rotation.y = Math.PI;
      arches.add(ring, pane);
      archLights.push(pane);
    }
  }
  root.add(arches);

  // ── Entablature and cornice ─────────────────────────────────────────
  const entab = add(new Mesh(keep(new BoxGeometry(W + 0.75, ENTAB, D + 0.75)), chrome), chrome, 0);
  const cornice = add(
    new Mesh(keep(new BoxGeometry(W + 1.0, CORNICE, D + 1.0)), chrome),
    chrome,
    0,
  );

  // ── Tower floors: glass, slab band, chrome fins, interior light ─────
  const floors = Array.from({ length: FLOORS }, (_, i) => {
    const [fw, fd] = floorSize(i);
    const y = BASE_TOP + i * FLOOR_H;
    const pane = add(new Mesh(keep(new BoxGeometry(fw, FLOOR_H - 0.08, fd)), glass), glass, i + 1);
    const band = add(
      new Mesh(keep(new BoxGeometry(fw + 0.18, 0.08, fd + 0.18)), chrome),
      chrome,
      i + 1,
    );
    // Interior light: a lit ceiling band inside the glass, not a solid box.
    const glow = new Mesh(keep(new BoxGeometry(fw - 0.25, 0.14, fd - 0.25)), lightMat.clone());
    keep(glow.material as Material);
    root.add(glow);
    // Fin positions around the perimeter.
    const fins: [number, number, boolean][] = [];
    const step = 0.46;
    for (let x = -fw / 2; x <= fw / 2 + 1e-6; x += step)
      fins.push([x, fd / 2 + 0.05, false], [x, -fd / 2 - 0.05, false]);
    for (let z = -fd / 2 + step; z < fd / 2 - 1e-6; z += step)
      fins.push([fw / 2 + 0.05, z, true], [-fw / 2 - 0.05, z, true]);
    return { pane, band, glow, y, fins, size: [fw, fd] as [number, number] };
  });
  const finCount = floors.reduce((n, f) => n + f.fins.length, 0);
  const fins = add(new InstancedMesh(blockGeo, chrome, finCount), chrome, 0);

  // ── Crown: drum, glass dome, chrome ribs, lantern ───────────────────
  const crown = new Group();
  crown.position.y = TOWER_TOP;
  const drum = new Mesh(
    keep(new CylinderGeometry(DOME_R, DOME_R, DRUM_H, 32 * opts.detail, 1, true)),
    glass,
  );
  drum.position.y = DRUM_H / 2;
  parts.push({ mesh: drum, real: glass, heatIndex: FLOORS });
  const drumRings = [0, DRUM_H].map((y) => {
    const ring = new Mesh(keep(new TorusGeometry(DOME_R, 0.04, 8, 48)), chrome);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    return ring;
  });
  const dome = new Mesh(
    keep(new SphereGeometry(DOME_R, 32 * opts.detail, 16, 0, Math.PI * 2, 0, Math.PI / 2)),
    glass,
  );
  dome.position.y = DRUM_H;
  parts.push({ mesh: dome, real: glass, heatIndex: FLOORS });
  const ribGeo = keep(new TorusGeometry(DOME_R, 0.03, 6, 32, Math.PI));
  const ribs = Array.from({ length: 6 }, (_, i) => {
    const rib = new Mesh(ribGeo, chrome);
    rib.position.y = DRUM_H;
    rib.rotation.y = (i * Math.PI) / 6;
    return rib;
  });
  const lantern = new Mesh(keep(new CylinderGeometry(0.16, 0.2, 0.34, 16)), lightMat.clone());
  keep(lantern.material as Material);
  lantern.position.y = DRUM_H + DOME_R + 0.17;
  crown.add(drum, ...drumRings, dome, ...ribs, lantern);
  root.add(crown);

  // ── Uplights: soft cones of light up the front columns ──────────────
  const coneGeo = keep(new ConeGeometry(0.42, 2.7, 24, 1, true));
  const coneMat = keep(
    new MeshBasicMaterial({
      color: '#A9D8FF',
      transparent: true,
      opacity: 0,
      blending: AdditiveBlending,
      depthWrite: false,
      side: DoubleSide,
    }),
  );
  const uplights = cols
    .filter(([, z]) => z > 0)
    .map(([x, z]) => {
      const cone = new Mesh(coneGeo, coneMat);
      cone.position.set(x, PODIUM + 1.35, z + 0.02);
      cone.rotation.x = Math.PI; // wide end up
      root.add(cone);
      return cone;
    });

  // ── Point cloud of the whole building ───────────────────────────────
  const rand = rng(23);
  const count = opts.pointCount;
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const r = rand();
    let p: [number, number, number];
    if (r < 0.15) {
      const [cx, cz] = cols[Math.floor(rand() * cols.length)]!;
      p = [cx, PODIUM + rand() * (COL_TOP - PODIUM), cz];
    } else if (r < 0.75) {
      const f = floors[Math.floor(rand() * FLOORS)]!;
      const [fw, fd] = f.size;
      const y = f.y + rand() * FLOOR_H;
      p = rand() < 0.5 ? [-fw / 2 + rand() * fw, y, fd / 2] : [fw / 2, y, -fd / 2 + rand() * fd];
    } else if (r < 0.9) {
      const a = rand() * Math.PI * 2;
      const e = rand() * (Math.PI / 2);
      p = [
        Math.cos(a) * Math.cos(e) * DOME_R,
        TOWER_TOP + DRUM_H + Math.sin(e) * DOME_R,
        Math.sin(a) * Math.cos(e) * DOME_R,
      ];
    } else {
      p = [(rand() * 2 - 1) * (W / 2 + 0.8), PODIUM, (rand() * 2 - 1) * (D / 2 + 0.8)];
    }
    positions.set(p, i * 3);
    seeds[i] = rand();
  }
  const cloudGeo = keep(new BufferGeometry());
  cloudGeo.setAttribute('position', new BufferAttribute(positions, 3));
  cloudGeo.setAttribute('aSeed', new BufferAttribute(seeds, 1));

  // ── Wireframe of the whole building (drawn progressively) ───────────
  const wireVerts: number[] = [];
  const boxEdges = (cx: number, cy: number, cz: number, w: number, h: number, d: number) => {
    const xs = [cx - w / 2, cx + w / 2];
    const ys = [cy - h / 2, cy + h / 2];
    const zs = [cz - d / 2, cz + d / 2];
    for (const y of ys) for (const z of zs) wireVerts.push(xs[0]!, y, z, xs[1]!, y, z);
    for (const y of ys) for (const x of xs) wireVerts.push(x, y, zs[0]!, x, y, zs[1]!);
    for (const x of xs) for (const z of zs) wireVerts.push(x, ys[0]!, z, x, ys[1]!, z);
  };
  steps.forEach((s, i) => boxEdges(0, s.y, 0, W + 1.6 - i * 0.4, STEP, D + 1.6 - i * 0.4));
  for (const [x, z] of cols) wireVerts.push(x, PODIUM, z, x, COL_TOP, z);
  boxEdges(0, COL_TOP + ENTAB / 2, 0, W + 0.75, ENTAB, D + 0.75);
  floors.forEach((f) => boxEdges(0, f.y + FLOOR_H / 2, 0, f.size[0], FLOOR_H, f.size[1]));
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    for (let s = 0; s < 8; s++) {
      const e0 = (s / 8) * (Math.PI / 2);
      const e1 = ((s + 1) / 8) * (Math.PI / 2);
      const y0 = TOWER_TOP + DRUM_H + Math.sin(e0) * DOME_R;
      const y1 = TOWER_TOP + DRUM_H + Math.sin(e1) * DOME_R;
      wireVerts.push(
        Math.cos(a) * Math.cos(e0) * DOME_R,
        y0,
        Math.sin(a) * Math.cos(e0) * DOME_R,
        Math.cos(a) * Math.cos(e1) * DOME_R,
        y1,
        Math.sin(a) * Math.cos(e1) * DOME_R,
      );
    }
  }
  const wireGeo = keep(new BufferGeometry());
  wireGeo.setAttribute('position', new BufferAttribute(new Float32Array(wireVerts), 3));
  const wireMat = keep(
    new LineBasicMaterial({ color: COLORS.wire, transparent: true, opacity: 0 }),
  );
  const wire = new LineSegments(wireGeo, wireMat);
  root.add(wire);
  const wireCount = wireVerts.length / 3;

  // ── Scaffold around the tower ───────────────────────────────────────
  const scafVerts: number[] = [];
  const sx = W / 2 + 0.55;
  const sz = D / 2 + 0.55;
  for (let x = -sx; x <= sx + 1e-6; x += 1) scafVerts.push(x, BASE_TOP, sz, x, TOWER_TOP + 0.5, sz);
  for (let z = -sz; z <= sz + 1e-6; z += 1) scafVerts.push(sx, BASE_TOP, z, sx, TOWER_TOP + 0.5, z);
  for (let i = 0; i <= FLOORS; i++) {
    const y = BASE_TOP + i * FLOOR_H;
    scafVerts.push(-sx, y, sz, sx, y, sz, sx, y, sz, sx, y, -sz);
  }
  const scafGeo = keep(new BufferGeometry());
  scafGeo.setAttribute('position', new BufferAttribute(new Float32Array(scafVerts), 3));
  const scafMat = keep(new LineBasicMaterial({ color: '#C9D2DE', transparent: true, opacity: 0 }));
  root.add(new LineSegments(scafGeo, scafMat));

  // ── Clash markers ───────────────────────────────────────────────────
  const markerMat = keep(
    new MeshBasicMaterial({
      color: COLORS.marker,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
  );
  const markerGeo = keep(new SphereGeometry(0.12, 16, 8));
  const markers = [
    new Vector3(1.2, BASE_TOP + 1.4, D / 2 - 0.2),
    new Vector3(W / 2 - 0.2, BASE_TOP + 4.2, 0.4),
    new Vector3(-0.8, COL_TOP + 0.1, D / 2 + 0.1),
  ].map((p) => {
    const s = new Mesh(markerGeo, markerMat);
    s.position.copy(p);
    root.add(s);
    return s;
  });

  for (const p of parts) {
    p.mesh.castShadow = true;
    p.mesh.receiveShadow = true;
  }

  // ── State → scene ───────────────────────────────────────────────────
  let look: BuildState['look'] = 'real';
  function setLook(next: BuildState['look']) {
    if (next === look) return;
    look = next;
    for (const p of parts) {
      p.mesh.material =
        next === 'real' ? p.real : next === 'ghost' ? ghost : heat[p.heatIndex ?? 0]!;
    }
  }

  const hidden = (mesh: { visible: boolean }, on: boolean) => {
    mesh.visible = on;
  };

  function apply(s: BuildState, time: number) {
    setLook(s.look);

    steps.forEach((step, i) => {
      const k = easeOut(s.podium * STEPS - i);
      hidden(step.mesh, k > 0.001);
      step.mesh.scale.set(1, Math.max(0.001, k), 1);
      step.mesh.position.y = step.y - (STEP / 2) * (1 - k);
    });

    cols.forEach(([x, z], i) => {
      const k = easeOut(s.columns * 1.6 - (i / cols.length) * 0.6);
      const h = Math.max(0.001, COL_SHAFT * k);
      m.makeScale(1, h, 1).setPosition(x, PODIUM + COL_BASE + h / 2, z);
      shafts.setMatrixAt(i, m);
      m.makeScale(0.42 * Math.min(1, k * 3), COL_BASE, 0.42 * Math.min(1, k * 3)).setPosition(
        x,
        PODIUM + COL_BASE / 2,
        z,
      );
      bases.setMatrixAt(i, m);
      const cap = k > 0.95 ? 1 : 0.0001;
      m.makeScale(0.46 * cap, COL_CAP, 0.46 * cap).setPosition(
        x,
        PODIUM + COL_BASE + COL_SHAFT + COL_CAP / 2,
        z,
      );
      caps.setMatrixAt(i, m);
    });
    shafts.instanceMatrix.needsUpdate =
      bases.instanceMatrix.needsUpdate =
      caps.instanceMatrix.needsUpdate =
        true;

    const c = easeOut(s.core);
    hidden(core, c > 0.001);
    core.scale.set(1, Math.max(0.001, c), 1);
    core.position.y = PODIUM + (coreH * c) / 2;
    arches.visible = c > 0.6;

    const e = easeOut(s.entab);
    hidden(entab, e > 0.001);
    hidden(cornice, e > 0.001);
    entab.position.y = COL_TOP + ENTAB / 2 + (1 - e) * 1.5;
    cornice.position.y = COL_TOP + ENTAB + CORNICE / 2 + (1 - e) * 1.7;

    let fi = 0;
    floors.forEach((f, i) => {
      const k = easeOut(s.floors - i);
      const on = k > 0.001;
      hidden(f.pane, on);
      hidden(f.band, on);
      const drop = (1 - k) * 1.2;
      f.pane.position.y = f.y + (FLOOR_H - 0.08) / 2 + drop;
      f.band.position.y = f.y + FLOOR_H - 0.04 + drop;
      f.pane.scale.set(1, Math.max(0.001, k), 1);
      for (const [x, z, side] of f.fins) {
        const h = (FLOOR_H - 0.08) * k;
        m.makeScale(side ? 0.12 : 0.05, Math.max(0.0001, h), side ? 0.05 : 0.12).setPosition(
          x,
          f.y + h / 2 + drop,
          z,
        );
        fins.setMatrixAt(fi++, m);
      }
      const light = clamp01(s.lights - (i + 1));
      (f.glow.material as MeshBasicMaterial).opacity = 0.85 * light * (on ? 1 : 0);
      f.glow.position.y = f.y + FLOOR_H - 0.2 + drop;
      f.glow.visible = light > 0 && on;
    });
    fins.instanceMatrix.needsUpdate = true;

    const g = clamp01(s.lights);
    archLights.forEach((pane, i) => {
      (pane.material as MeshBasicMaterial).opacity = 0.5 * clamp01(g * 1.5 - (i % 6) * 0.08);
    });

    const d = easeOut(s.dome);
    crown.visible = d > 0.001;
    crown.scale.setScalar(0.6 + 0.4 * d);
    crown.position.y = TOWER_TOP + (1 - d) * 1.5;
    const lanternOn = clamp01(s.lights - FLOORS);
    (lantern.material as MeshBasicMaterial).opacity = 0.2 + 0.8 * lanternOn;

    coneMat.opacity = 0.11 * clamp01(s.uplights);
    for (const cone of uplights) cone.visible = s.uplights > 0;

    wireMat.opacity = s.wireOpacity;
    wire.visible = s.wireOpacity > 0.001;
    wireGeo.setDrawRange(0, Math.floor(wireCount * clamp01(s.wire)) & ~1);

    scafMat.opacity = 0.55 * clamp01(s.scaffold);

    markerMat.opacity = s.markers * (0.55 + 0.45 * Math.sin(time * 6));
    for (const mk of markers) {
      mk.visible = s.markers > 0.01;
      mk.scale.setScalar(1 + 0.35 * Math.sin(time * 6));
    }
  }

  return {
    root,
    cloudGeo,
    pointCount: count,
    apply,
    dispose() {
      for (const d of disposables) d.dispose();
      shafts.dispose();
      bases.dispose();
      caps.dispose();
      fins.dispose();
    },
  };
}
