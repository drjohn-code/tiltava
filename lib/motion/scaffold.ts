/**
 * Procedural scaffolding for <BuildSection> (BUILD-PROMPT §7.5).
 *
 * Pure geometry: given a section's size, returns the paths of a façade
 * scaffold in elevation. The motion engine turns the plan into an SVG overlay
 * and animates it; nothing here touches the DOM, so it is unit-tested.
 *
 *  - bays 120–160 px wide, lifts 90–120 px high;
 *  - standards (verticals) on base plates, ledgers (horizontals) at every
 *    lift, transoms (short isometric stubs into the wall) at every joint;
 *  - diagonal braces in every third bay, boards on alternate lifts;
 *  - amber couplers at every joint.
 *
 * The overlay is kept to MAX_ELEMENTS SVG elements. When a large section
 * would exceed that, the plan merges parts into one path per lift (couplers,
 * then boards), then per column (braces), then widens bays and lifts towards
 * their maximum. The scaffold is therefore always drawable as SVG and never
 * needs the canvas fallback the spec allows above 250 elements.
 */

export type Density = 'light' | 'normal' | 'dense';

export const BAY_MIN = 120;
export const BAY_MAX = 160;
export const LIFT_MIN = 90;
export const LIFT_MAX = 120;
export const MAX_ELEMENTS = 250;

/** Target sizes per density: more bays and lifts as density rises. */
const TARGETS: Record<Density, { bay: number; lift: number }> = {
  light: { bay: 160, lift: 120 },
  normal: { bay: 140, lift: 105 },
  dense: { bay: 120, lift: 90 },
};

/** Distance from the section edges. */
const INSET = 12;
const COUPLER_R = 2.5;
const BOARD_H = 5;
const PLATE_W = 14;
const PLATE_H = 3;
/** Transom stub: 30° up-right, the isometric "into the wall" direction. */
const TRANSOM = { dx: 8, dy: -4.6 };

export type PartKind =
  'standard' | 'plates' | 'ledger' | 'transoms' | 'brace' | 'board' | 'coupler';

export interface ScaffoldPart {
  kind: PartKind;
  d: string;
  /** Column (standard index or bay index), when the part belongs to one. */
  col?: number;
  /** Lift level, 1 = lowest ledger. */
  level?: number;
}

export interface ScaffoldPlan {
  width: number;
  height: number;
  bays: number;
  bay: number;
  levels: number;
  lift: number;
  left: number;
  base: number;
  grouped: { couplers: boolean; boards: boolean; braces: boolean };
  parts: ScaffoldPart[];
  /** SVG elements needed: <svg>, one <g> per part kind, one <path> per part. */
  elementCount: number;
}

const r = (n: number) => Math.round(n * 10) / 10;
const line = (x1: number, y1: number, x2: number, y2: number) =>
  `M${r(x1)} ${r(y1)}L${r(x2)} ${r(y2)}`;
const rect = (x: number, y: number, w: number, h: number) =>
  `M${r(x)} ${r(y)}h${r(w)}v${r(h)}h${r(-w)}z`;
const dot = (cx: number, cy: number, rad: number) =>
  `M${r(cx - rad)} ${r(cy)}a${rad} ${rad} 0 1 0 ${rad * 2} 0a${rad} ${rad} 0 1 0 ${-rad * 2} 0`;

function fit(available: number, target: number, min: number, max: number) {
  if (available < min) return { count: 1, size: Math.max(0, available) };
  const count = Math.max(1, Math.floor(available / target));
  const size = Math.min(max, Math.max(min, available / count));
  return { count, size };
}

interface Options {
  bayTarget: number;
  liftTarget: number;
  groupCouplers: boolean;
  groupBoards: boolean;
  groupBraces: boolean;
  /** Caps the number of lifts; the scaffold then hangs from the section top. */
  maxLevels?: number;
}

function build(width: number, height: number, o: Options): ScaffoldPlan {
  const { count: bays, size: bay } = fit(width - INSET * 2, o.bayTarget, BAY_MIN, BAY_MAX);
  const fitted = fit(height - INSET * 2, o.liftTarget, LIFT_MIN, LIFT_MAX);
  const lift = fitted.size;
  const capped = o.maxLevels !== undefined && fitted.count > o.maxLevels;
  const levels = capped ? o.maxLevels! : fitted.count;

  // Centre the scaffold horizontally and stand it on the section's bottom
  // edge (or, for a very tall section, cover its top part, where the reader is).
  const left = (width - bays * bay) / 2;
  const base = capped ? INSET + 10 + levels * lift : height - INSET;
  const xs = Array.from({ length: bays + 1 }, (_, i) => left + i * bay);
  const ys = Array.from({ length: levels + 1 }, (_, k) => base - k * lift); // ys[0] = base
  const top = ys[levels]!;

  const parts: ScaffoldPart[] = [];

  xs.forEach((x, col) => {
    parts.push({ kind: 'standard', col, d: line(x, base, x, top - 10) });
  });
  parts.push({
    kind: 'plates',
    d: xs.map((x) => rect(x - PLATE_W / 2, base, PLATE_W, PLATE_H)).join(''),
  });

  for (let level = 1; level <= levels; level++) {
    const y = ys[level]!;
    parts.push({ kind: 'ledger', level, d: line(xs[0]!, y, xs[bays]!, y) });
    parts.push({
      kind: 'transoms',
      level,
      d: xs.map((x) => line(x, y, x + TRANSOM.dx, y + TRANSOM.dy)).join(''),
    });
  }

  // Braces: every third bay, zig-zagging up the lifts.
  for (let col = 0; col < bays; col += 3) {
    const segments: string[] = [];
    for (let level = 1; level <= levels; level++) {
      const y0 = ys[level - 1]!;
      const y1 = ys[level]!;
      const [xa, xb] = level % 2 ? [xs[col]!, xs[col + 1]!] : [xs[col + 1]!, xs[col]!];
      const d = line(xa, y0, xb, y1);
      if (o.groupBraces) segments.push(d);
      else parts.push({ kind: 'brace', col, level, d });
    }
    if (o.groupBraces) parts.push({ kind: 'brace', col, d: segments.join('') });
  }

  // Boards: working platforms on alternate lifts (2, 4, …), one per bay.
  for (let level = 2; level <= levels; level += 2) {
    const y = ys[level]! - BOARD_H;
    const boards = Array.from({ length: bays }, (_, col) => ({
      col,
      d: rect(xs[col]! + 2, y, bay - 4, BOARD_H),
    }));
    if (o.groupBoards) parts.push({ kind: 'board', level, d: boards.map((b) => b.d).join('') });
    else boards.forEach((b) => parts.push({ kind: 'board', level, col: b.col, d: b.d }));
  }

  // Couplers at every standard × ledger joint.
  for (let level = 1; level <= levels; level++) {
    const y = ys[level]!;
    if (o.groupCouplers) {
      parts.push({ kind: 'coupler', level, d: xs.map((x) => dot(x, y, COUPLER_R)).join('') });
    } else {
      xs.forEach((x, col) => parts.push({ kind: 'coupler', level, col, d: dot(x, y, COUPLER_R) }));
    }
  }

  const kinds = new Set(parts.map((p) => p.kind));
  return {
    width,
    height,
    bays,
    bay,
    levels,
    lift,
    left,
    base,
    grouped: { couplers: o.groupCouplers, boards: o.groupBoards, braces: o.groupBraces },
    parts,
    elementCount: 1 + kinds.size + parts.length,
  };
}

/**
 * Plans a scaffold for a section of `width` × `height` CSS pixels. The result
 * always has at most MAX_ELEMENTS elements.
 */
export function planScaffold(width: number, height: number, density: Density = 'normal') {
  const w = Math.max(0, Math.round(width));
  const h = Math.max(0, Math.round(height));
  const target = TARGETS[density];
  const attempts: Options[] = [
    {
      bayTarget: target.bay,
      liftTarget: target.lift,
      groupCouplers: false,
      groupBoards: false,
      groupBraces: false,
    },
    {
      bayTarget: target.bay,
      liftTarget: target.lift,
      groupCouplers: true,
      groupBoards: false,
      groupBraces: false,
    },
    {
      bayTarget: target.bay,
      liftTarget: target.lift,
      groupCouplers: true,
      groupBoards: true,
      groupBraces: false,
    },
    {
      bayTarget: target.bay,
      liftTarget: target.lift,
      groupCouplers: true,
      groupBoards: true,
      groupBraces: true,
    },
    {
      bayTarget: BAY_MAX,
      liftTarget: LIFT_MAX,
      groupCouplers: true,
      groupBoards: true,
      groupBraces: true,
    },
  ];
  let plan = build(w, h, attempts[0]!);
  for (const o of attempts.slice(1)) {
    if (plan.elementCount <= MAX_ELEMENTS) break;
    plan = build(w, h, o);
  }
  // Very tall sections: fewer lifts until the plan fits.
  const last = attempts[attempts.length - 1]!;
  for (let levels = plan.levels - 1; plan.elementCount > MAX_ELEMENTS && levels >= 1; levels--) {
    plan = build(w, h, { ...last, maxLevels: levels });
  }
  return plan;
}
