import type { CSSProperties } from 'react';
import { iso, seeded, type P3 } from '@/components/iso/iso-kit';
import { MethodArtController } from './MethodArtController';

/**
 * "How we build" illustration (§7.6, SVG version of MethodBuilding): one
 * building that evolves through the six stages. Every stage is a layer of
 * this server-rendered SVG; <MethodArtController> only switches
 * `data-step` and CSS does the rest (globals.css, "Method art").
 * Without JavaScript or with reduced motion it shows the finished building.
 */
const { xy, poly, line, box } = iso(20);

const W = 6;
const D = 3.6;
const H = 1.5;
const LEVELS = 3;
const TOP = H * LEVELS;

function windowPanels() {
  const panels: { d: string; i: number }[] = [];
  let i = 0;
  for (let k = 0; k < LEVELS; k++) {
    const z0 = k * H + 0.45;
    const z1 = z0 + 0.65;
    for (const x0 of [0.55, 2.4, 4.25]) {
      const x1 = x0 + 1.2;
      panels.push({
        d: poly([
          [x0, D, z0],
          [x1, D, z0],
          [x1, D, z1],
          [x0, D, z1],
        ]),
        i: i++,
      });
    }
    for (const y0 of [0.5, 2.0]) {
      const y1 = y0 + 1.1;
      panels.push({
        d: poly([
          [W, y0, z0],
          [W, y1, z0],
          [W, y1, z1],
          [W, y0, z1],
        ]),
        i: i++,
      });
    }
  }
  return panels;
}

function wireframe(): string[] {
  const lines: string[] = [];
  const corners: [number, number][] = [
    [0, 0],
    [W, 0],
    [W, D],
    [0, D],
  ];
  for (let k = 0; k <= LEVELS; k++) {
    const z = k * H;
    for (let c = 0; c < 4; c++) {
      const [ax, ay] = corners[c]!;
      const [bx, by] = corners[(c + 1) % 4]!;
      lines.push(line([ax, ay, z], [bx, by, z]));
    }
  }
  for (const [x, y] of [...corners, [W / 2, 0], [W / 2, D]] as [number, number][]) {
    lines.push(line([x, y, 0], [x, y, TOP]));
  }
  return lines;
}

function scanDots() {
  const rand = seeded(11);
  const dots: { x: number; y: number; hot: boolean }[] = [];
  for (let i = 0; i < 150; i++) {
    const r = rand();
    let p: P3;
    if (r < 0.4) p = [rand() * W, D, rand() * TOP];
    else if (r < 0.7) p = [W, rand() * D, rand() * TOP];
    else if (r < 0.85) p = [rand() * W, rand() * D, TOP];
    else p = [-0.8 + rand() * (W + 1.6), -0.8 + rand() * (D + 1.6), 0];
    const [x, y] = xy(p);
    dots.push({ x, y, hot: rand() < 0.18 });
  }
  return dots;
}

/** 4D order: foundation, then each storey, then the roof edge. */
function solids() {
  const parts: { faces: ReturnType<typeof box>; i: number }[] = [
    { faces: box([-0.2, -0.2, -0.25], [W + 0.4, D + 0.4, 0.25]), i: 0 },
  ];
  for (let k = 0; k < LEVELS; k++) parts.push({ faces: box([0, 0, k * H], [W, D, H]), i: k + 1 });
  parts.push({ faces: box([-0.1, -0.1, TOP], [W + 0.2, D + 0.2, 0.18]), i: LEVELS + 1 });
  return parts;
}

function scaffold(): { lines: string[]; couplers: [number, number][] } {
  const y = D + 0.45;
  const lines: string[] = [];
  const couplers: [number, number][] = [];
  const xs = [-0.2, 1.3, 2.8, 4.3, 5.8];
  for (const x of xs) lines.push(line([x, y, 0], [x, y, TOP + 0.6]));
  for (let k = 0; k <= LEVELS; k++) {
    const z = k * H + 0.15;
    lines.push(line([xs[0]!, y, z], [xs[xs.length - 1]!, y, z]));
    for (const x of xs) couplers.push(xy([x, y, z]));
  }
  lines.push(line([xs[0]!, y, 0.15], [xs[1]!, y, H + 0.15]));
  lines.push(line([xs[2]!, y, H + 0.15], [xs[3]!, y, 2 * H + 0.15]));
  return { lines, couplers };
}

const GANTT: [number, number][] = [
  [0, 34],
  [22, 70],
  [58, 104],
  [90, 140],
  [124, 236],
  [222, 268],
];

export function MethodArt({ names, tag }: { names: string[]; tag: string }) {
  const dots = scanDots();
  const scaffolding = scaffold();
  const ground = poly([
    [-1.2, -1.2, -0.25],
    [W + 1.4, -1.2, -0.25],
    [W + 1.4, D + 1.4, -0.25],
    [-1.2, D + 1.4, -0.25],
  ]);
  const scanner = xy([-0.9, D + 1.1, 0]);
  const tagAt = xy([W, 0, TOP + 1.2]);
  const clashes = [xy([W * 0.5, D, H * 1.55]), xy([W, D * 0.55, H * 2.4])];

  return (
    <MethodArtController names={names}>
      <svg
        viewBox="-130 -130 300 345"
        className="method-art__svg"
        aria-hidden="true"
        focusable="false"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="ma-heat" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#E9A23B" stopOpacity="0.85" />
            <stop offset="0.55" stopColor="#C9852A" stopOpacity="0.45" />
            <stop offset="1" stopColor="#3A4E6B" stopOpacity="0.5" />
          </linearGradient>
        </defs>

        {/* Plot */}
        <path d={ground} fill="none" stroke="#C9D2DE" strokeOpacity="0.35" strokeDasharray="3 4" />

        {/* 05 Build, 06 Verify: the solid building, assembled in 4D order */}
        <g className="ma-layer ma-solid">
          {solids().map(({ faces, i }) => (
            <g key={i} className="ma-el" style={{ '--i': i } as CSSProperties}>
              <path d={faces.left} fill="#D9D2C4" />
              <path d={faces.right} fill="#B4AC9D" />
              <path d={faces.top} fill="#F5F2EC" />
            </g>
          ))}
          <g className="ma-windows">
            {windowPanels().map((w) => (
              <path
                key={w.i}
                d={w.d}
                className="ma-window"
                style={{ '--i': w.i } as CSSProperties}
              />
            ))}
          </g>
        </g>

        {/* 03 Simulate: thermal wash and load arrows */}
        <g className="ma-layer ma-heat">
          <path d={box([0, 0, 0], [W, D, TOP]).left} fill="url(#ma-heat)" />
          <path d={box([0, 0, 0], [W, D, TOP]).right} fill="url(#ma-heat)" />
          {[1.5, 3, 4.5].map((x) => {
            const [ax, ay] = xy([x, D / 2, TOP + 1.3]);
            const [bx, by] = xy([x, D / 2, TOP + 0.15]);
            return (
              <path
                key={x}
                d={`M${ax} ${ay}L${bx} ${by}M${bx - 4} ${by - 6}L${bx} ${by}L${bx + 4} ${by - 6}`}
                stroke="#F5C26B"
                strokeWidth="1.6"
                fill="none"
              />
            );
          })}
        </g>

        {/* 02 Model: wireframe that draws itself, with clash markers */}
        <g className="ma-layer ma-wire">
          {wireframe().map((d, i) => (
            <path
              key={i}
              d={d}
              pathLength={1}
              className="ma-wire-line"
              style={{ '--i': i } as CSSProperties}
            />
          ))}
        </g>
        <g className="ma-layer ma-clash">
          {clashes.map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r="9" className="ma-clash-ring" />
              <circle cx={x} cy={y} r="3" fill="#E9A23B" />
            </g>
          ))}
        </g>

        {/* 01 Scan: a point cloud and the scanner's rays */}
        <g className="ma-layer ma-scan">
          {dots
            .filter((_, i) => i % 9 === 0)
            .map((d, i) => (
              <path
                key={`r${i}`}
                d={`M${scanner[0]} ${scanner[1]}L${d.x.toFixed(1)} ${d.y.toFixed(1)}`}
                stroke="#E9A23B"
                strokeOpacity="0.25"
                strokeWidth="0.6"
              />
            ))}
          {dots.map((d, i) => (
            <circle
              key={i}
              cx={d.x.toFixed(1)}
              cy={d.y.toFixed(1)}
              r={d.hot ? 1.8 : 1.2}
              fill={d.hot ? '#E9A23B' : '#C9D2DE'}
              className="ma-dot"
              style={{ '--i': i % 30 } as CSSProperties}
            />
          ))}
          <path
            d={`M${scanner[0]} ${scanner[1]}l-6 14M${scanner[0]} ${scanner[1]}l6 14M${scanner[0]} ${scanner[1]}v14`}
            stroke="#C9D2DE"
            strokeWidth="1.2"
          />
          <rect x={scanner[0] - 4} y={scanner[1] - 6} width="8" height="6" fill="#E9A23B" />
        </g>

        {/* 05 Build: scaffolding in front of the façade */}
        <g className="ma-layer ma-scaffold">
          {scaffolding.lines.map((d, i) => (
            <path key={i} d={d} stroke="#C9D2DE" strokeWidth="1.3" strokeOpacity="0.85" />
          ))}
          {scaffolding.couplers.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2" fill="#E9A23B" />
          ))}
        </g>

        {/* 06 Verify: as-built tag */}
        <g className="ma-layer ma-tag">
          <path
            d={`M${tagAt[0]} ${tagAt[1] + 14}L${tagAt[0]} ${tagAt[1] + 40}`}
            stroke="#E9A23B"
            strokeWidth="1.2"
          />
          <rect x={tagAt[0] - 62} y={tagAt[1] - 6} width="124" height="20" rx="3" fill="#E9A23B" />
          <text
            x={tagAt[0]}
            y={tagAt[1] + 8}
            textAnchor="middle"
            className="ma-tag-text"
            fill="#0F1B2D"
          >
            {tag}
          </text>
        </g>

        {/* 04 Plan: the schedule, one bar per stage */}
        <g className="ma-layer ma-gantt" transform="translate(-118 156)">
          <path d="M0 -6H270" stroke="#C9D2DE" strokeOpacity="0.3" />
          {GANTT.map(([a, b], i) => (
            <rect
              key={i}
              x={a}
              y={i * 9}
              width={b - a}
              height="5"
              rx="1"
              className="ma-bar"
              style={{ '--i': i } as CSSProperties}
            />
          ))}
        </g>
      </svg>
    </MethodArtController>
  );
}
