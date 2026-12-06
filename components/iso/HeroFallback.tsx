import { LOGO_FACES, faceFill } from '@/components/ui/logo-geometry';

/**
 * Static hero illustration: the finished T-block on an isometric survey grid.
 * This is the no-WebGL / reduced-motion fallback for <HeroSite /> (§7.4) and
 * the hero visual until the 3D scene arrives in Phase 3. Decorative.
 */
const TOP = { x: 320, y: 230 };
const RIGHT = { x: 600, y: 392 };
const LEFT = { x: 40, y: 392 };
const STEPS = 12;

function point(u: number, v: number) {
  return {
    x: TOP.x + u * (RIGHT.x - TOP.x) + v * (LEFT.x - TOP.x),
    y: TOP.y + u * (RIGHT.y - TOP.y) + v * (LEFT.y - TOP.y),
  };
}

function gridLines() {
  const lines: { x1: number; y1: number; x2: number; y2: number }[] = [];
  for (let i = 0; i <= STEPS; i++) {
    const t = i / STEPS;
    const a = point(t, 0);
    const b = point(t, 1);
    const c = point(0, t);
    const d = point(1, t);
    lines.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y }, { x1: c.x, y1: c.y, x2: d.x, y2: d.y });
  }
  return lines;
}

export function HeroFallback({ className }: { className?: string }) {
  const bottom = point(1, 1);
  // Place the base of the stem (symbol coords 25.98, 30) on the plot centre.
  const centre = point(0.5, 0.5);
  const scale = 2.7;
  const tx = centre.x - 25.98 * scale;
  const ty = centre.y - 30 * scale;
  const scan = [point(0.2, 0), point(0.2, 1)];

  return (
    <svg
      viewBox="0 0 640 600"
      className={className}
      aria-hidden="true"
      focusable="false"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g stroke="#C9D2DE" strokeOpacity="0.2" strokeWidth="1">
        {gridLines().map((l, i) => (
          <line key={i} {...l} />
        ))}
      </g>
      <path
        d={`M${TOP.x} ${TOP.y}L${RIGHT.x} ${RIGHT.y}L${bottom.x} ${bottom.y}L${LEFT.x} ${LEFT.y}Z`}
        fill="none"
        stroke="#C9D2DE"
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />
      {/* Laser-scan sweep, frozen mid-pass. */}
      <line
        x1={scan[0]!.x}
        y1={scan[0]!.y}
        x2={scan[1]!.x}
        y2={scan[1]!.y}
        stroke="#E9A23B"
        strokeWidth="2"
        strokeOpacity="0.8"
      />
      {/* Contact shadow under the stem. */}
      <path
        d={`M${centre.x} ${centre.y - 30}L${centre.x + 70} ${centre.y + 10}L${centre.x} ${centre.y + 50}L${centre.x - 70} ${centre.y + 10}Z`}
        fill="#1B2A40"
        fillOpacity="0.55"
      />
      <g transform={`translate(${tx} ${ty}) scale(${scale})`}>
        {LOGO_FACES.map((f, i) => (
          <path key={i} d={f.d} fill={faceFill('dark', f)} />
        ))}
      </g>
      {/* Survey stakes with amber couplers at the plot corners. */}
      {[TOP, RIGHT, bottom, LEFT].map((p, i) => (
        <g key={i}>
          <line
            x1={p.x}
            y1={p.y}
            x2={p.x}
            y2={p.y - 22}
            stroke="#C9D2DE"
            strokeOpacity="0.6"
            strokeWidth="1.5"
          />
          <circle cx={p.x} cy={p.y - 22} r="3" fill="#E9A23B" />
        </g>
      ))}
    </svg>
  );
}
