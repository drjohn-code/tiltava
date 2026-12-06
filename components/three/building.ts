/**
 * The Tiltava building, shared by the hero and "How we build": a
 * traditional capitol, in polished metal and glass. A terrace with front
 * steps carries two colonnaded wings and a central block with a portico
 * and pediment; above it rises a drum ringed by columns, a great ribbed
 * glass dome and a lantern.
 *
 * `apply(state)` assembles it: at `assembly` 0 every part waits away from
 * its place; as `assembly` runs to 1 the parts arrive in construction order.
 * Wings slide in, columns rise, the pediment folds up, the drum's columns
 * converge, and the dome's segments fold closed like petals.
 */
import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  Object3D,
  PlaneGeometry,
  Quaternion,
  ShaderMaterial,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  type Material,
} from 'three';

// ── Dimensions (1 unit ≈ 4 m) ───────────────────────────────────────────
const TERRACE_W = 17;
const TERRACE_D = 7;
const TERRACE_H = 0.5;
const WING_X0 = 2.6;
const WING_X1 = 7.6;
const WING_D = 4;
const WING_H = 2.2;
const CORE_W = 5.2;
const CORE_D = 5;
const CORE_H = 3;
const PORTICO_Z0 = CORE_D / 2;
const PORTICO_Z1 = 4.1;
const COL_H_WING = WING_H;
const COL_H_PORTICO = 2.8;
const ENTAB_H = 0.3;
const PED_H = 1.0;
const DRUM_Y = TERRACE_H + CORE_H + ENTAB_H;
const DRUM_BASE_H = 0.45;
const DRUM_R = 2.05;
const DRUM_COLS = 24;
const DRUM_COL_H = 1.7;
const DRUM_TOP = DRUM_Y + DRUM_BASE_H + DRUM_COL_H;
const ATTIC_H = 0.55;
const DOME_Y = DRUM_TOP + 0.25 + ATTIC_H;
const DOME_R = 1.8;
const DOME_STRETCH = 1.3;
const GORES = 16;
export const HEIGHT = DOME_Y + DOME_R * DOME_STRETCH + 1.3;
export const WIDTH = TERRACE_W;

export const COLORS = {
  chrome: '#EEF3F9',
  satin: '#5E6E84',
  dark: '#121A26',
  glass: '#6FA8D8',
  light: '#A8D6FF',
  wire: '#8FD3FF',
  ghost: '#5FB8FF',
  marker: '#E9A23B',
};

export interface BuildState {
  /** 0–1: the parts arrive in construction order. */
  assembly: number;
  look: 'real' | 'ghost' | 'heat';
  /** Point cloud opacity, and the x of the scan plane that reveals it. */
  cloud: number;
  scanX: number;
  /** Wireframe drawn fraction and opacity. */
  wire: number;
  wireOpacity: number;
  scaffold: number;
  markers: number;
  /** The lantern and the drum's inner glass, 0–1. */
  glow: number;
}

export const EMPTY: BuildState = {
  assembly: 0,
  look: 'real',
  cloud: 0,
  scanX: -99,
  wire: 0,
  wireOpacity: 0,
  scaffold: 0,
  markers: 0,
  glow: 0,
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const span = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
export const easeOut = (t: number) => 1 - (1 - clamp01(t)) ** 3;
const easeInOut = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
};

function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A part that flies in from an offset (position, spin) to its place. */
interface Flight {
  obj: Object3D;
  home: Vector3;
  from: Vector3;
  spin: number;
  t0: number;
  t1: number;
  /** Grows up from the ground instead of only moving. */
  grow?: boolean;
}

interface Column {
  x: number;
  z: number;
  y: number;
  h: number;
  r: number;
  t0: number;
  t1: number;
  /** null: rises in place (wings, portico). Otherwise converges from here (drum). */
  from: Vector3 | null;
}

export function createBuilding(opts: { pointCount: number; detail: number }) {
  const root = new Group();
  const disposables: { dispose(): void }[] = [];
  const keep = <T extends { dispose(): void }>(x: T) => (disposables.push(x), x);
  const m = new Matrix4();
  const q = new Quaternion();
  const v = new Vector3();
  const sv3 = new Vector3();

  // ── Materials: mirror chrome, brushed titanium, polished dark metal,
  //    and glass with clearcoat and an iridescent sheen (refractive on the
  //    high tier).
  const high = opts.detail > 1;
  const chrome = keep(
    new MeshPhysicalMaterial({
      color: COLORS.chrome,
      metalness: 1,
      roughness: 0.05,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      envMapIntensity: 1.6,
    }),
  );
  const satin = keep(
    new MeshPhysicalMaterial({
      color: COLORS.satin,
      metalness: 1,
      roughness: 0.14,
      clearcoat: 0.5,
      clearcoatRoughness: 0.15,
      envMapIntensity: 1.4,
    }),
  );
  const dark = keep(
    new MeshPhysicalMaterial({
      color: COLORS.dark,
      metalness: 0.9,
      roughness: 0.08,
      clearcoat: 1,
      envMapIntensity: 1.2,
    }),
  );
  const glass = keep(
    new MeshPhysicalMaterial(
      high
        ? {
            color: COLORS.glass,
            metalness: 0,
            roughness: 0.02,
            transmission: 0.92,
            thickness: 0.35,
            ior: 1.45,
            iridescence: 0.35,
            iridescenceIOR: 1.3,
            clearcoat: 1,
            envMapIntensity: 2,
            side: DoubleSide,
          }
        : {
            color: COLORS.glass,
            metalness: 0.2,
            roughness: 0.04,
            transparent: true,
            opacity: 0.55,
            iridescence: 0.3,
            clearcoat: 1,
            envMapIntensity: 2.2,
            side: DoubleSide,
            depthWrite: false,
          },
    ),
  );
  const ghost = keep(
    new MeshBasicMaterial({
      color: COLORS.ghost,
      transparent: true,
      opacity: 0.16,
      blending: AdditiveBlending,
      depthWrite: false,
      side: DoubleSide,
    }),
  );
  const HEAT_STEPS = 6;
  const heat = Array.from({ length: HEAT_STEPS }, (_, i) =>
    keep(
      new MeshBasicMaterial({
        color: new Color('#FF7A3D').lerp(new Color('#3D8BFF'), i / (HEAT_STEPS - 1)),
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        side: DoubleSide,
      }),
    ),
  );
  const heatFor = (y: number) =>
    heat[Math.min(HEAT_STEPS - 1, Math.floor((y / HEIGHT) * HEAT_STEPS))]!;

  const meshes: { mesh: Mesh | InstancedMesh; real: Material; heatY: number }[] = [];
  const flights: Flight[] = [];
  const unitBox = keep(new BoxGeometry(1, 1, 1));

  /** Many small parts of one kind (windows, balusters…), each with its own flight. */
  interface DetailItem {
    pos: Vector3;
    size: Vector3;
    from: Vector3;
    t0: number;
    t1: number;
    grow?: boolean;
    rotY?: number;
  }
  const detailSets: { mesh: InstancedMesh; items: DetailItem[] }[] = [];
  function details(geo: BufferGeometry, mat: Material, items: DetailItem[], heatY: number) {
    const mesh = new InstancedMesh(geo, mat, items.length);
    root.add(mesh);
    meshes.push({ mesh, real: mat, heatY });
    detailSets.push({ mesh, items });
  }
  const dq = new Quaternion();
  const yAxis = new Vector3(0, 1, 0);

  /** A box part; its pivot sits at its base, so it can grow upwards. */
  function boxPart(
    size: [number, number, number],
    at: [number, number, number],
    mat: Material,
    fly: Omit<Flight, 'obj' | 'home'>,
  ) {
    const pivot = new Group();
    const mesh = new Mesh(unitBox, mat);
    mesh.scale.set(...size);
    mesh.position.y = size[1] / 2;
    pivot.add(mesh);
    pivot.position.set(...at);
    root.add(pivot);
    meshes.push({ mesh, real: mat, heatY: at[1] });
    flights.push({ obj: pivot, home: new Vector3(...at), ...fly });
  }

  // ── Terrace and front steps ───────────────────────────────────────────
  boxPart([TERRACE_W, TERRACE_H, TERRACE_D], [0, 0, 0], dark, {
    from: new Vector3(0, -1.5, 0),
    spin: 0,
    t0: 0,
    t1: 0.08,
    grow: true,
  });
  for (let i = 0; i < 3; i++) {
    boxPart(
      [5.4 - i * 0.4, TERRACE_H / 3, 0.45],
      [0, (i * TERRACE_H) / 3, TERRACE_D / 2 + 0.9 - i * 0.45],
      dark,
      { from: new Vector3(0, 0, 3), spin: 0, t0: 0.04 + i * 0.015, t1: 0.12 + i * 0.015 },
    );
  }

  // ── Wings: they slide in from the sides ───────────────────────────────
  for (const side of [-1, 1]) {
    const cx = side * ((WING_X0 + WING_X1) / 2);
    const w = WING_X1 - WING_X0;
    boxPart([w, WING_H, WING_D], [cx, TERRACE_H, -0.3], satin, {
      from: new Vector3(side * 10, 1.5, -1),
      spin: side * 0.5,
      t0: 0.03,
      t1: 0.2,
    });
    boxPart([w + 0.5, ENTAB_H, WING_D + 0.9], [cx, TERRACE_H + WING_H, 0.05], chrome, {
      from: new Vector3(0, 3.5, 0),
      spin: 0,
      t0: 0.3,
      t1: 0.42,
    });
    boxPart([w + 0.2, 0.25, WING_D + 0.6], [cx, TERRACE_H + WING_H + ENTAB_H, 0.05], satin, {
      from: new Vector3(0, 4, 0),
      spin: 0,
      t0: 0.34,
      t1: 0.45,
    });
  }

  // ── Central block and portico ─────────────────────────────────────────
  boxPart([CORE_W, CORE_H, CORE_D], [0, TERRACE_H, 0], satin, {
    from: new Vector3(0, 8, 0),
    spin: 0.6,
    t0: 0.1,
    t1: 0.26,
  });
  boxPart([CORE_W + 0.5, ENTAB_H, CORE_D + 0.5], [0, TERRACE_H + CORE_H, 0], chrome, {
    from: new Vector3(0, 4, 0),
    spin: 0,
    t0: 0.3,
    t1: 0.44,
  });
  boxPart(
    [CORE_W - 0.2, ENTAB_H, PORTICO_Z1 - PORTICO_Z0 + 0.3],
    [0, TERRACE_H + COL_H_PORTICO, (PORTICO_Z0 + PORTICO_Z1) / 2],
    chrome,
    { from: new Vector3(0, 0, 4), spin: 0, t0: 0.36, t1: 0.46 },
  );

  // Pediment: a triangular prism that folds up from lying flat.
  const pedShape = new Shape();
  pedShape.moveTo(-(CORE_W - 0.1) / 2, 0);
  pedShape.lineTo((CORE_W - 0.1) / 2, 0);
  pedShape.lineTo(0, PED_H);
  pedShape.closePath();
  const pedDepth = PORTICO_Z1 - PORTICO_Z0 + 0.3;
  const pedGeo = keep(new ExtrudeGeometry(pedShape, { depth: pedDepth, bevelEnabled: false }));
  const pedPivot = new Group();
  const pedMesh = new Mesh(pedGeo, chrome);
  pedMesh.position.z = -pedDepth;
  pedPivot.add(pedMesh);
  const tympShape = new Shape();
  tympShape.moveTo(-(CORE_W - 0.9) / 2, 0.12);
  tympShape.lineTo((CORE_W - 0.9) / 2, 0.12);
  tympShape.lineTo(0, PED_H - 0.22);
  tympShape.closePath();
  const tympanum = new Mesh(
    keep(new ExtrudeGeometry(tympShape, { depth: 0.05, bevelEnabled: false })),
    glass,
  );
  tympanum.position.z = 0.01;
  pedPivot.add(tympanum);
  meshes.push({ mesh: tympanum, real: glass, heatY: TERRACE_H + COL_H_PORTICO });
  const slopeLen = Math.hypot(CORE_W / 2, PED_H) + 0.2;
  const slopeAngle = Math.atan2(PED_H, CORE_W / 2);
  for (const sign of [-1, 1]) {
    const rake = new Mesh(unitBox, chrome);
    rake.scale.set(slopeLen, 0.1, 0.3);
    rake.position.set((sign * CORE_W) / 4, PED_H / 2 + 0.03, 0.05);
    rake.rotation.z = -sign * slopeAngle;
    pedPivot.add(rake);
    meshes.push({ mesh: rake, real: chrome, heatY: TERRACE_H + COL_H_PORTICO });
  }
  pedPivot.position.set(0, TERRACE_H + COL_H_PORTICO + ENTAB_H, PORTICO_Z1 + 0.15);
  root.add(pedPivot);
  meshes.push({ mesh: pedMesh, real: chrome, heatY: TERRACE_H + COL_H_PORTICO });
  const pedFold = { t0: 0.42, t1: 0.54 };

  // ── Columns: wings and portico rise in place, the drum's converge ─────
  const columns: Column[] = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      columns.push({
        x: side * (WING_X0 + 0.35 + i * ((WING_X1 - WING_X0 - 0.7) / 5)),
        z: WING_D / 2 - 0.3 + 0.35,
        y: TERRACE_H,
        h: COL_H_WING,
        r: 0.13,
        t0: 0.18 + i * 0.012,
        t1: 0.3 + i * 0.012,
        from: null,
      });
    }
  }
  for (let i = 0; i < 8; i++) {
    columns.push({
      x: -(CORE_W - 0.6) / 2 + i * ((CORE_W - 0.6) / 7),
      z: PORTICO_Z1 - 0.2,
      y: TERRACE_H,
      h: COL_H_PORTICO,
      r: 0.15,
      t0: 0.22 + i * 0.01,
      t1: 0.34 + i * 0.01,
      from: null,
    });
  }
  for (let i = 0; i < DRUM_COLS; i++) {
    const a = (i / DRUM_COLS) * Math.PI * 2;
    columns.push({
      x: Math.cos(a) * DRUM_R,
      z: Math.sin(a) * DRUM_R,
      y: DRUM_Y + DRUM_BASE_H,
      h: DRUM_COL_H,
      r: 0.09,
      t0: 0.56 + (i % 6) * 0.012,
      t1: 0.7 + (i % 6) * 0.012,
      from: new Vector3(
        Math.cos(a) * DRUM_R * 2.6,
        DRUM_Y + DRUM_BASE_H + 2.5,
        Math.sin(a) * DRUM_R * 2.6,
      ),
    });
  }
  // Fluted shafts: 20 concave flutes around the circumference.
  const fluteShape = new Shape();
  const FLUTES = 20;
  const STEPS = FLUTES * (high ? 8 : 4);
  for (let i = 0; i <= STEPS; i++) {
    const t = (i / STEPS) * Math.PI * 2;
    const r = 1 - 0.07 * Math.abs(Math.sin((t * FLUTES) / 2));
    if (i === 0) fluteShape.moveTo(Math.cos(t) * r, Math.sin(t) * r);
    else fluteShape.lineTo(Math.cos(t) * r, Math.sin(t) * r);
  }
  const shaftGeo = keep(
    new ExtrudeGeometry(fluteShape, { depth: 1, bevelEnabled: false, curveSegments: 1 }),
  );
  shaftGeo.rotateX(-Math.PI / 2); // extrude along +y: base at the origin, so it grows upwards
  const shafts = new InstancedMesh(shaftGeo, chrome, columns.length);
  const caps = new InstancedMesh(unitBox, chrome, columns.length * 2);
  const ringGeo = keep(new TorusGeometry(1, 0.22, 8, 28));
  ringGeo.rotateX(Math.PI / 2);
  const rings = new InstancedMesh(ringGeo, chrome, columns.length * 2);
  root.add(shafts, caps, rings);
  meshes.push(
    { mesh: shafts, real: chrome, heatY: 2 },
    { mesh: caps, real: chrome, heatY: 2 },
    { mesh: rings, real: chrome, heatY: 2 },
  );

  // ── Details that gather onto the building ─────────────────────────────
  const baseBox = keep(new BoxGeometry(1, 1, 1));
  baseBox.translate(0, 0.5, 0);
  const V = (x: number, y: number, z: number) => new Vector3(x, y, z);
  const panes: DetailItem[] = [];
  const frames: DetailItem[] = [];
  const addWindow = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    t0: number,
    side = false,
  ) => {
    const from = side ? V(Math.sign(x) * 2.5, 0, 0) : V(0, 0, 2.5);
    const rotY = side ? Math.PI / 2 : 0;
    frames.push({
      pos: V(x, y - 0.05, z),
      size: V(w + 0.12, h + 0.1, 0.05),
      from,
      t0,
      t1: t0 + 0.1,
      rotY,
    });
    panes.push({
      pos: V(x, y, z + (side ? 0 : 0.02) + (side ? 0 : 0)),
      size: V(w, h, 0.04),
      from,
      t0: t0 + 0.02,
      t1: t0 + 0.12,
      rotY,
    });
  };
  const wingFront = -0.3 + WING_D / 2 + 0.02;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = side * (WING_X0 + 0.35 + (i + 0.5) * ((WING_X1 - WING_X0 - 0.7) / 5));
      addWindow(x, TERRACE_H + 0.3, wingFront, 0.42, 0.72, 0.24 + i * 0.012);
      addWindow(x, TERRACE_H + 1.3, wingFront, 0.42, 0.52, 0.27 + i * 0.012);
    }
    for (const z of [-1.4, 0.8]) {
      addWindow(side * (WING_X1 + 0.02), TERRACE_H + 0.3, z, 0.42, 0.72, 0.28, true);
      addWindow(side * (WING_X1 + 0.02), TERRACE_H + 1.3, z, 0.42, 0.52, 0.3, true);
    }
  }
  for (let i = 0; i < 7; i++) {
    const x = -(CORE_W - 0.6) / 2 + (i + 0.5) * ((CORE_W - 0.6) / 7);
    addWindow(x, TERRACE_H + 0.35, CORE_D / 2 + 0.02, 0.36, 0.95, 0.27 + i * 0.01);
    addWindow(x, TERRACE_H + 1.7, CORE_D / 2 + 0.02, 0.36, 0.6, 0.3 + i * 0.01);
  }
  details(baseBox, chrome, frames, 1.5);
  details(baseBox, glass, panes, 1.5);

  // Pilasters at the wings' corners and ends.
  const pilasters: DetailItem[] = [];
  for (const side of [-1, 1]) {
    for (const x of [WING_X0 + 0.1, WING_X1 - 0.1]) {
      pilasters.push({
        pos: V(side * x, TERRACE_H, wingFront + 0.03),
        size: V(0.3, WING_H, 0.12),
        from: V(0, 0, 0),
        t0: 0.2,
        t1: 0.3,
        grow: true,
      });
    }
    for (const z of [-2.2, -0.3, 1.55]) {
      pilasters.push({
        pos: V(side * (WING_X1 + 0.04), TERRACE_H, z),
        size: V(0.12, WING_H, 0.3),
        from: V(0, 0, 0),
        t0: 0.22,
        t1: 0.32,
        grow: true,
      });
    }
  }
  details(baseBox, satin, pilasters, 1.5);

  // Dentils: a row of small blocks under each cornice.
  const dentils: DetailItem[] = [];
  for (const side of [-1, 1]) {
    for (let x = WING_X0 - 0.15; x <= WING_X1 + 0.15; x += 0.17) {
      dentils.push({
        pos: V(side * x, TERRACE_H + WING_H - 0.1, 0.05 + (WING_D + 0.9) / 2 + 0.02),
        size: V(0.08, 0.09, 0.08),
        from: V(0, 0, 1.6),
        t0: 0.4 + Math.abs(x) * 0.006,
        t1: 0.47 + Math.abs(x) * 0.006,
      });
    }
  }
  for (let x = -(CORE_W - 0.2) / 2; x <= (CORE_W - 0.2) / 2; x += 0.17) {
    dentils.push({
      pos: V(x, TERRACE_H + COL_H_PORTICO - 0.1, PORTICO_Z1 + 0.17),
      size: V(0.08, 0.09, 0.08),
      from: V(0, 0, 1.6),
      t0: 0.42 + Math.abs(x) * 0.008,
      t1: 0.49 + Math.abs(x) * 0.008,
    });
  }
  details(baseBox, chrome, dentils, 3);

  // Balustrades along the wings' roofs: balusters drop in, rails follow.
  const balusterGeo = keep(new CylinderGeometry(0.035, 0.055, 1, 8));
  balusterGeo.translate(0, 0.5, 0);
  const balusters: DetailItem[] = [];
  const roofY = TERRACE_H + WING_H + ENTAB_H + 0.25;
  const roofEdge = 0.05 + (WING_D + 0.6) / 2 - 0.12;
  for (const side of [-1, 1]) {
    for (let x = WING_X0 - 0.05; x <= WING_X1 + 0.05; x += 0.2) {
      balusters.push({
        pos: V(side * x, roofY + 0.05, roofEdge),
        size: V(1, 0.26, 1),
        from: V(0, 2.5, 0),
        t0: 0.46 + (x - WING_X0) * 0.012,
        t1: 0.52 + (x - WING_X0) * 0.012,
      });
    }
    for (let z = -2.1; z <= roofEdge; z += 0.2) {
      balusters.push({
        pos: V(side * (WING_X1 + 0.1), roofY + 0.05, z),
        size: V(1, 0.26, 1),
        from: V(0, 2.5, 0),
        t0: 0.5,
        t1: 0.57,
      });
    }
  }
  details(balusterGeo, chrome, balusters, roofY);
  const rails: DetailItem[] = [];
  for (const side of [-1, 1]) {
    const cx = side * ((WING_X0 + WING_X1) / 2);
    rails.push({
      pos: V(cx, roofY, roofEdge),
      size: V(WING_X1 - WING_X0 + 0.3, 0.05, 0.14),
      from: V(0, 2, 0),
      t0: 0.45,
      t1: 0.52,
    });
    rails.push({
      pos: V(cx, roofY + 0.31, roofEdge),
      size: V(WING_X1 - WING_X0 + 0.3, 0.06, 0.14),
      from: V(0, 3, 0),
      t0: 0.55,
      t1: 0.62,
    });
    rails.push({
      pos: V(side * (WING_X1 + 0.1), roofY + 0.31, (roofEdge - 2.1) / 2),
      size: V(0.14, 0.06, roofEdge + 2.1),
      from: V(0, 3, 0),
      t0: 0.56,
      t1: 0.63,
    });
  }
  details(baseBox, chrome, rails, roofY);

  // ── Drum, attic, dome, lantern ────────────────────────────────────────
  const drum = new Group();
  const drumBase = new Mesh(
    keep(new CylinderGeometry(DRUM_R + 0.35, DRUM_R + 0.45, DRUM_BASE_H, 48 * opts.detail)),
    satin,
  );
  drumBase.position.y = DRUM_BASE_H / 2;
  const inner = new Mesh(
    keep(new CylinderGeometry(DRUM_R - 0.35, DRUM_R - 0.35, DRUM_COL_H, 40 * opts.detail, 1, true)),
    glass,
  );
  inner.position.y = DRUM_BASE_H + DRUM_COL_H / 2;
  const innerGlowMat = keep(
    new MeshBasicMaterial({
      color: COLORS.light,
      transparent: true,
      opacity: 0,
      blending: AdditiveBlending,
      depthWrite: false,
      side: DoubleSide,
    }),
  );
  const innerGlow = new Mesh(
    keep(new CylinderGeometry(DRUM_R - 0.45, DRUM_R - 0.45, DRUM_COL_H * 0.8, 40, 1, true)),
    innerGlowMat,
  );
  innerGlow.position.y = inner.position.y;
  drum.add(drumBase, inner, innerGlow);
  root.add(drum);
  meshes.push(
    { mesh: drumBase, real: satin, heatY: DRUM_Y },
    { mesh: inner, real: glass, heatY: DRUM_Y + 1 },
  );
  flights.push({
    obj: drum,
    home: new Vector3(0, DRUM_Y, 0),
    from: new Vector3(0, 7, 0),
    spin: Math.PI,
    t0: 0.5,
    t1: 0.62,
  });

  const attic = new Group();
  const ring = new Mesh(
    keep(new CylinderGeometry(DRUM_R + 0.25, DRUM_R + 0.25, 0.25, 48 * opts.detail)),
    chrome,
  );
  ring.position.y = 0.125;
  const atticWall = new Mesh(
    keep(new CylinderGeometry(DRUM_R - 0.05, DRUM_R + 0.05, ATTIC_H, 48 * opts.detail)),
    satin,
  );
  atticWall.position.y = 0.25 + ATTIC_H / 2;
  attic.add(ring, atticWall);
  root.add(attic);
  meshes.push(
    { mesh: ring, real: chrome, heatY: DRUM_TOP },
    { mesh: atticWall, real: satin, heatY: DRUM_TOP },
  );
  flights.push({
    obj: attic,
    home: new Vector3(0, DRUM_TOP, 0),
    from: new Vector3(0, 5, 0),
    spin: -Math.PI / 2,
    t0: 0.66,
    t1: 0.76,
  });

  // Dome gores: each hinges on the base ring and folds up into place.
  const gores: { pivot: Group; axis: Vector3; t0: number; t1: number }[] = [];
  const goreLen = (Math.PI * 2) / GORES;
  const ribGeo = keep(new TorusGeometry(DOME_R, 0.035, 6, 24, Math.PI / 2));
  for (let i = 0; i < GORES; i++) {
    const phi = i * goreLen;
    const mid = phi + goreLen / 2;
    const geo = keep(new SphereGeometry(DOME_R, 4 * opts.detail, 14, phi, goreLen, 0, Math.PI / 2));
    const hinge = new Vector3(-Math.cos(mid) * DOME_R, 0, Math.sin(mid) * DOME_R);
    const pivot = new Group();
    pivot.position.set(hinge.x, DOME_Y, hinge.z);
    const centre = hinge.clone().multiplyScalar(-1);
    const gore = new Mesh(geo, glass);
    gore.position.copy(centre);
    gore.scale.y = DOME_STRETCH;
    // A chrome rib along the gore's leading meridian.
    const rib = new Mesh(ribGeo, chrome);
    rib.position.copy(centre);
    rib.rotation.y = Math.PI + phi;
    rib.scale.set(1, DOME_STRETCH, 1);
    pivot.add(gore, rib);
    root.add(pivot);
    meshes.push(
      { mesh: gore, real: glass, heatY: DOME_Y + 1 },
      { mesh: rib, real: chrome, heatY: DOME_Y + 1 },
    );
    gores.push({
      pivot,
      axis: new Vector3(Math.sin(mid), 0, Math.cos(mid)),
      t0: 0.72 + (i / GORES) * 0.12,
      t1: 0.84 + (i / GORES) * 0.12,
    });
  }

  const lantern = new Group();
  const lanternBody = new Mesh(keep(new CylinderGeometry(0.32, 0.36, 0.55, 20)), chrome);
  lanternBody.position.y = 0.28;
  const lanternGlowMat = keep(
    new MeshBasicMaterial({
      color: COLORS.light,
      transparent: true,
      opacity: 0.2,
      blending: AdditiveBlending,
      depthWrite: false,
    }),
  );
  const lanternGlow = new Mesh(keep(new SphereGeometry(0.5, 16, 12)), lanternGlowMat);
  lanternGlow.position.y = 0.3;
  const lanternCap = new Mesh(
    keep(new SphereGeometry(0.36, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2)),
    chrome,
  );
  lanternCap.position.y = 0.55;
  const finial = new Mesh(keep(new CylinderGeometry(0.02, 0.06, 0.5, 8)), chrome);
  finial.position.y = 1.05;
  lantern.add(lanternBody, lanternGlow, lanternCap, finial);
  const lanternY = DOME_Y + DOME_R * DOME_STRETCH - 0.05;
  root.add(lantern);
  meshes.push(
    { mesh: lanternBody, real: chrome, heatY: HEIGHT },
    { mesh: lanternCap, real: chrome, heatY: HEIGHT },
  );
  flights.push({
    obj: lantern,
    home: new Vector3(0, lanternY, 0),
    from: new Vector3(0, 4.5, 0),
    spin: Math.PI * 2,
    t0: 0.9,
    t1: 1,
  });

  // ── Soft contact shadow: fades out, so there is no ground edge ────────
  const shadowMat = keep(
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uOpacity: { value: 0 } },
      vertexShader:
        'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader:
        'uniform float uOpacity; varying vec2 vUv; void main(){ float d = length((vUv - 0.5) * 2.0); gl_FragColor = vec4(0.01, 0.03, 0.07, uOpacity * (1.0 - smoothstep(0.1, 1.0, d))); }',
    }),
  );
  const shadow = new Mesh(keep(new PlaneGeometry(TERRACE_W * 1.5, TERRACE_D * 2.6)), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.01;
  root.add(shadow);

  // ── Point cloud of the finished building ──────────────────────────────
  const rand = rng(31);
  const count = opts.pointCount;
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const r = rand();
    let p: [number, number, number];
    if (r < 0.32) {
      const a = rand() * Math.PI * 2;
      const e = rand() * (Math.PI / 2);
      p = [
        Math.cos(a) * Math.cos(e) * DOME_R,
        DOME_Y + Math.sin(e) * DOME_R * DOME_STRETCH,
        Math.sin(a) * Math.cos(e) * DOME_R,
      ];
    } else if (r < 0.48) {
      const c = columns[Math.floor(rand() * columns.length)]!;
      p = [c.x, c.y + rand() * c.h, c.z];
    } else if (r < 0.62) {
      const a = rand() * Math.PI * 2;
      p = [Math.cos(a) * DRUM_R, DRUM_Y + rand() * (DOME_Y - DRUM_Y), Math.sin(a) * DRUM_R];
    } else if (r < 0.86) {
      const side = rand() < 0.5 ? -1 : 1;
      p = [
        side * (WING_X0 + rand() * (WING_X1 - WING_X0)),
        TERRACE_H + rand() * WING_H,
        WING_D / 2 - 0.3,
      ];
    } else {
      p = [(rand() - 0.5) * CORE_W, TERRACE_H + rand() * (CORE_H + PED_H), CORE_D / 2];
    }
    positions.set(p, i * 3);
    seeds[i] = rand();
  }
  const cloudGeo = keep(new BufferGeometry());
  cloudGeo.setAttribute('position', new BufferAttribute(positions, 3));
  cloudGeo.setAttribute('aSeed', new BufferAttribute(seeds, 1));

  // ── Wireframe of the finished building ────────────────────────────────
  const wv: number[] = [];
  const boxEdges = (cx: number, y0: number, cz: number, w: number, h: number, d: number) => {
    const xs = [cx - w / 2, cx + w / 2];
    const ys = [y0, y0 + h];
    const zs = [cz - d / 2, cz + d / 2];
    for (const y of ys) for (const z of zs) wv.push(xs[0]!, y, z, xs[1]!, y, z);
    for (const y of ys) for (const x of xs) wv.push(x, y, zs[0]!, x, y, zs[1]!);
    for (const x of xs) for (const z of zs) wv.push(x, ys[0]!, z, x, ys[1]!, z);
  };
  const circle = (r: number, y: number, n = 32) => {
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2;
      const a1 = ((i + 1) / n) * Math.PI * 2;
      wv.push(Math.cos(a0) * r, y, Math.sin(a0) * r, Math.cos(a1) * r, y, Math.sin(a1) * r);
    }
  };
  boxEdges(0, 0, 0, TERRACE_W, TERRACE_H, TERRACE_D);
  for (const side of [-1, 1])
    boxEdges(
      side * ((WING_X0 + WING_X1) / 2),
      TERRACE_H,
      -0.3,
      WING_X1 - WING_X0,
      WING_H + ENTAB_H,
      WING_D,
    );
  boxEdges(0, TERRACE_H, 0, CORE_W, CORE_H + ENTAB_H, CORE_D);
  for (const c of columns) wv.push(c.x, c.y, c.z, c.x, c.y + c.h, c.z);
  const pz = PORTICO_Z1 + 0.15;
  const py = TERRACE_H + COL_H_PORTICO + ENTAB_H;
  wv.push(-CORE_W / 2, py, pz, 0, py + PED_H, pz, 0, py + PED_H, pz, CORE_W / 2, py, pz);
  circle(DRUM_R + 0.4, DRUM_Y);
  circle(DRUM_R, DRUM_Y + DRUM_BASE_H);
  circle(DRUM_R + 0.25, DRUM_TOP);
  circle(DRUM_R, DOME_Y);
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    for (let s = 0; s < 8; s++) {
      const e0 = (s / 8) * (Math.PI / 2);
      const e1 = ((s + 1) / 8) * (Math.PI / 2);
      wv.push(
        Math.cos(a) * Math.cos(e0) * DOME_R,
        DOME_Y + Math.sin(e0) * DOME_R * DOME_STRETCH,
        Math.sin(a) * Math.cos(e0) * DOME_R,
        Math.cos(a) * Math.cos(e1) * DOME_R,
        DOME_Y + Math.sin(e1) * DOME_R * DOME_STRETCH,
        Math.sin(a) * Math.cos(e1) * DOME_R,
      );
    }
  }
  const wireGeo = keep(new BufferGeometry());
  wireGeo.setAttribute('position', new BufferAttribute(new Float32Array(wv), 3));
  const wireMat = keep(
    new LineBasicMaterial({ color: COLORS.wire, transparent: true, opacity: 0 }),
  );
  const wire = new LineSegments(wireGeo, wireMat);
  root.add(wire);
  const wireCount = wv.length / 3;

  // ── Scaffold around the drum and dome ─────────────────────────────────
  const sc: number[] = [];
  const SR = DRUM_R + 0.9;
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    sc.push(
      Math.cos(a) * SR,
      DRUM_Y,
      Math.sin(a) * SR,
      Math.cos(a) * SR,
      HEIGHT - 0.6,
      Math.sin(a) * SR,
    );
  }
  for (let y = DRUM_Y; y <= HEIGHT - 0.6; y += 0.75) {
    for (let i = 0; i < 20; i++) {
      const a0 = (i / 20) * Math.PI * 2;
      const a1 = ((i + 1) / 20) * Math.PI * 2;
      sc.push(Math.cos(a0) * SR, y, Math.sin(a0) * SR, Math.cos(a1) * SR, y, Math.sin(a1) * SR);
    }
  }
  const scafGeo = keep(new BufferGeometry());
  scafGeo.setAttribute('position', new BufferAttribute(new Float32Array(sc), 3));
  const scafMat = keep(new LineBasicMaterial({ color: '#C9D2DE', transparent: true, opacity: 0 }));
  root.add(new LineSegments(scafGeo, scafMat));

  // ── Clash markers ─────────────────────────────────────────────────────
  const markerMat = keep(
    new MeshBasicMaterial({
      color: COLORS.marker,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
  );
  const markerGeo = keep(new SphereGeometry(0.16, 16, 8));
  const markers = [
    new Vector3(1.2, TERRACE_H + COL_H_PORTICO, PORTICO_Z1),
    new Vector3(DRUM_R, DRUM_Y + 1.2, 0.6),
    new Vector3(-5, TERRACE_H + WING_H, WING_D / 2),
  ].map((p) => {
    const s = new Mesh(markerGeo, markerMat);
    s.position.copy(p);
    root.add(s);
    return s;
  });

  // ── State → scene ─────────────────────────────────────────────────────
  let look: BuildState['look'] = 'real';
  function setLook(next: BuildState['look']) {
    if (next === look) return;
    look = next;
    for (const p of meshes)
      p.mesh.material = next === 'real' ? p.real : next === 'ghost' ? ghost : heatFor(p.heatY);
  }

  function apply(s: BuildState, time: number) {
    setLook(s.look);
    const a = s.assembly;

    for (const f of flights) {
      const k = easeInOut(span(a, f.t0, f.t1));
      f.obj.visible = k > 0.001;
      f.obj.position.copy(f.home).addScaledVector(f.from, 1 - k);
      f.obj.rotation.y = f.spin * (1 - k);
      if (f.grow) f.obj.scale.set(1, Math.max(0.001, k), 1);
    }

    const pk = easeOut(span(a, pedFold.t0, pedFold.t1));
    pedPivot.visible = pk > 0.001;
    pedPivot.rotation.x = (Math.PI / 2) * (1 - pk);

    columns.forEach((c, i) => {
      const k = easeOut(span(a, c.t0, c.t1));
      const on = k > 0.001 ? 1 : 0.0001;
      const h = Math.max(0.0001, c.h * (c.from ? 1 : k));
      v.set(c.x, c.y, c.z);
      if (c.from) v.lerp(c.from, 1 - k);
      m.compose(v, q.identity(), sv3.set(c.r * on, h * on, c.r * on));
      shafts.setMatrixAt(i, m);
      const capOn = (c.from ? k : span(k, 0.9, 1)) > 0 ? on : 0.0001;
      m.compose(
        sv3.set(v.x, v.y + h + 0.05, v.z),
        q,
        new Vector3(c.r * 3 * capOn, 0.1, c.r * 3 * capOn),
      );
      caps.setMatrixAt(i * 2, m);
      m.compose(sv3.set(v.x, v.y + 0.05, v.z), q, new Vector3(c.r * 3 * on, 0.1, c.r * 3 * on));
      caps.setMatrixAt(i * 2 + 1, m);
      const ringR = c.r * 1.25;
      m.compose(sv3.set(v.x, v.y + 0.14, v.z), q, new Vector3(ringR * on, ringR * on, ringR * on));
      rings.setMatrixAt(i * 2, m);
      m.compose(
        sv3.set(v.x, v.y + h - 0.04, v.z),
        q,
        new Vector3(ringR * capOn, ringR * capOn, ringR * capOn),
      );
      rings.setMatrixAt(i * 2 + 1, m);
    });
    shafts.instanceMatrix.needsUpdate = true;
    rings.instanceMatrix.needsUpdate = true;

    for (const set of detailSets) {
      set.items.forEach((it, i) => {
        const k = easeOut(span(a, it.t0, it.t1));
        const on = k > 0.001 ? 1 : 0.0001;
        v.copy(it.pos).addScaledVector(it.from, 1 - k);
        sv3.copy(it.size).multiplyScalar(on);
        if (it.grow) sv3.y = Math.max(0.0001, it.size.y * k);
        dq.setFromAxisAngle(yAxis, it.rotY ?? 0);
        m.compose(v, dq, sv3);
        set.mesh.setMatrixAt(i, m);
      });
      set.mesh.instanceMatrix.needsUpdate = true;
    }
    caps.instanceMatrix.needsUpdate = true;

    for (const g of gores) {
      const k = easeOut(span(a, g.t0, g.t1));
      g.pivot.visible = k > 0.001;
      g.pivot.quaternion.setFromAxisAngle(g.axis, 1.9 * (1 - k));
    }

    shadowMat.uniforms.uOpacity!.value = 0.6 * easeOut(span(a, 0, 0.1));
    innerGlowMat.opacity = 0.35 * s.glow;
    lanternGlowMat.opacity = 0.12 + 0.6 * s.glow;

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
      caps.dispose();
      rings.dispose();
      for (const set of detailSets) set.mesh.dispose();
    },
  };
}
