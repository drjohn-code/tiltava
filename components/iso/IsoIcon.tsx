import type { ReactNode } from 'react';
import type { CategoryId } from '@/lib/catalogue';

/**
 * Isometric icon kit (§6.5): small "architectural model" illustrations drawn
 * from unit blocks, in the logo's palette (steel faces, one amber block).
 * Decorative: the card next to each icon names the category.
 */
const S = 10; // px per model unit
const COS = Math.cos(Math.PI / 6);

type P3 = readonly [number, number, number];

function xy([x, y, z]: P3): [number, number] {
  return [(x - y) * COS * S, (x + y) * 0.5 * S - z * S];
}

function project(p: P3): string {
  const [sx, sy] = xy(p);
  return `${sx.toFixed(2)} ${sy.toFixed(2)}`;
}

function poly(points: readonly P3[]): string {
  return `M${points.map(project).join('L')}Z`;
}

/** Polished metal. */
const STEEL = { top: '#E8EEF5', left: '#AEB9C7', right: '#6F7D91' };
/** Lit glass: the accent block. */
const AMBER = { top: '#BFE3FF', left: '#7FC4F5', right: '#4E9BDB' };
/** Tinted glass. */
const STONE = { top: '#7FB8E6', left: '#4E86B8', right: '#2E5F8F' };
type Palette = typeof STEEL;

/** The three visible faces of a box at (x, y, z) with size (w, d, h). */
function Box({ at: [x, y, z], size: [w, d, h], c = STEEL }: { at: P3; size: P3; c?: Palette }) {
  return (
    <g>
      <path
        d={poly([
          [x, y, z + h],
          [x + w, y, z + h],
          [x + w, y + d, z + h],
          [x, y + d, z + h],
        ])}
        fill={c.top}
      />
      <path
        d={poly([
          [x, y + d, z],
          [x + w, y + d, z],
          [x + w, y + d, z + h],
          [x, y + d, z + h],
        ])}
        fill={c.left}
      />
      <path
        d={poly([
          [x + w, y, z],
          [x + w, y + d, z],
          [x + w, y + d, z + h],
          [x + w, y, z + h],
        ])}
        fill={c.right}
      />
    </g>
  );
}

/** A box with a gable roof whose ridge runs along x. */
function House({ at: [x, y, z], size: [w, d, h], ridge }: { at: P3; size: P3; ridge: number }) {
  const r = z + h + ridge;
  const m = y + d / 2;
  return (
    <g>
      <Box at={[x, y, z]} size={[w, d, h]} />
      {/* Back slope, front slope, gable end. */}
      <path
        d={poly([
          [x, y, z + h],
          [x + w, y, z + h],
          [x + w, m, r],
          [x, m, r],
        ])}
        fill={STEEL.top}
      />
      <path
        d={poly([
          [x, m, r],
          [x + w, m, r],
          [x + w, y + d, z + h],
          [x, y + d, z + h],
        ])}
        fill="#C9D3DF"
      />
      <path
        d={poly([
          [x + w, y, z + h],
          [x + w, y + d, z + h],
          [x + w, m, r],
        ])}
        fill={STEEL.right}
      />
    </g>
  );
}

function Ground() {
  return (
    <path
      d={poly([
        [-0.3, -0.3, 0],
        [5.3, -0.3, 0],
        [5.3, 5.3, 0],
        [-0.3, 5.3, 0],
      ])}
      fill="none"
      stroke="#4A5566"
      strokeOpacity="0.35"
      strokeDasharray="2 3"
    />
  );
}

const ICONS: Record<CategoryId, () => ReactNode> = {
  'new-build': () => (
    <>
      <Ground />
      <House at={[0, 0, 0]} size={[3.4, 2.6, 2]} ridge={1.3} />
      <Box at={[3.9, 2.9, 0]} size={[1, 1, 1]} c={AMBER} />
    </>
  ),
  renovation: () => (
    <>
      <Ground />
      <House at={[0, 0, 0]} size={[3.4, 2.6, 2]} ridge={1.3} />
      {/* Scaffold standards and a ledger on the front face, amber couplers. */}
      <g stroke="#4A5566" strokeWidth="1.2">
        {[0.3, 1.7, 3.1].map((x) => (
          <path key={x} d={`M${project([x, 3, 0])}L${project([x, 3, 3])}`} />
        ))}
        <path d={`M${project([0.3, 3, 1.5])}L${project([3.1, 3, 1.5])}`} />
        <path d={`M${project([0.3, 3, 3])}L${project([3.1, 3, 3])}`} />
      </g>
      {[0.3, 1.7, 3.1].map((x) => (
        <circle key={x} cx={xy([x, 3, 1.5])[0]} cy={xy([x, 3, 1.5])[1]} r="1.8" fill="#4E9BDB" />
      ))}
    </>
  ),
  home: () => (
    <>
      <Box at={[0, 0, 0]} size={[4.4, 4.4, 0.3]} c={STONE} />
      <Box at={[0, 0, 0.3]} size={[0.3, 4.4, 2.8]} />
      <Box at={[0.3, 0, 0.3]} size={[4.1, 0.3, 2.8]} />
      <Box at={[0.3, 0.3, 0.3]} size={[2.6, 1, 1.1]} c={AMBER} />
      <Box at={[2.8, 2.6, 0.3]} size={[1.2, 1.2, 0.7]} c={STONE} />
    </>
  ),
  envelope: () => (
    <>
      <Ground />
      <Box at={[0, 0, 0]} size={[0.7, 4, 4]} />
      <Box at={[1.2, 0, 0]} size={[0.9, 4, 4]} c={STONE} />
      <Box at={[2.6, 0, 0]} size={[0.25, 4, 4]} c={AMBER} />
      <Box at={[3.35, 0, 0]} size={[0.5, 4, 4]} />
    </>
  ),
  commercial: () => (
    <>
      <Ground />
      <Box at={[0, 0, 0]} size={[1.8, 1.8, 4.6]} />
      <Box at={[2.3, 0.2, 0]} size={[2.8, 3.6, 1.6]} c={STONE} />
      <Box at={[0, 2.3, 0]} size={[1.8, 1.8, 1]} c={AMBER} />
    </>
  ),
};

export function IsoIcon({ category, className }: { category: CategoryId; className?: string }) {
  const Icon = ICONS[category];
  return (
    <svg
      viewBox="-50 -48 100 103"
      className={`iso-icon ${className ?? ''}`}
      aria-hidden="true"
      focusable="false"
      xmlns="http://www.w3.org/2000/svg"
    >
      <Icon />
    </svg>
  );
}
