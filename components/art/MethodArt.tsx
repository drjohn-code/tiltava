import type { CSSProperties } from 'react';
import { iso, seeded, type P3 } from '@/components/iso/iso-kit';
import { MethodArtController } from './MethodArtController';

/**
 * The Tiltava capitol as an isometric drawing, the same design as the 3D
 * model (components/three/building.ts): a terrace with front steps, two
 * colonnaded wings, a central block with a portico and pediment, a drum
 * ringed by columns, a ribbed glass dome and a lantern, in polished metal
 * and glass.
 *
 * Each stage of "How we build" is a layer; `data-step` on the wrapper picks
 * what shows (globals.css, "Method art"). The same drawing, finished, is the
 * hero's still image and the handover visual.
 */
const S = 9;
const { xy, poly, line, box } = iso(S);
const f1 = (v: number) => v.toFixed(1);

// Same proportions as the 3D model.
const TW = 17;
const TD = 7;
const TH = 0.5;
const WX0 = 2.6;
const WX1 = 7.6;
const WD = 4;
const WH = 2.2;
const CW = 5.2;
const CD = 5;
const CH = 3;
const PZ1 = 4.1;
const COLH = 2.8;
const ENT = 0.3;
const PED = 1.0;
const DRUM_Z = TH + CH + ENT;
const DRUM_R = 2.05;
const DRUM_TOP = DRUM_Z + 0.45 + 1.7;
const DOME_Z = DRUM_TOP + 0.25 + 0.55;
const DOME_R = 1.8;
const STRETCH = 1.3;

/** Model x/z (3D) → drawing x/y: the portico faces +y here. */
const centred = (w: number, d: number, cy: number, z: number, h: number, cx = 0) =>
  box([cx - w / 2, cy - d / 2, z], [w, d, h]);

const RX = 1.2247 * S; // ellipse radii of a projected horizontal circle, per unit radius
const RY = 0.7071 * S;

function Defs({ uid }: { uid: string }) {
  return (
    <defs>
      <linearGradient id={`${uid}-chrome`} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#5D6B80" />
        <stop offset="0.35" stopColor="#F4F8FC" />
        <stop offset="0.55" stopColor="#B7C3D2" />
        <stop offset="1" stopColor="#4E5B6E" />
      </linearGradient>
      <linearGradient id={`${uid}-glass`} x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stopColor="#9FD3F5" stopOpacity="0.9" />
        <stop offset="0.5" stopColor="#4F8FC4" stopOpacity="0.75" />
        <stop offset="1" stopColor="#1C3D63" stopOpacity="0.85" />
      </linearGradient>
      <linearGradient id={`${uid}-heat`} x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#FF7A3D" stopOpacity="0.85" />
        <stop offset="0.5" stopColor="#C04FD0" stopOpacity="0.6" />
        <stop offset="1" stopColor="#3D8BFF" stopOpacity="0.65" />
      </linearGradient>
      <filter id={`${uid}-glow`} x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="2.4" />
      </filter>
    </defs>
  );
}

// The same materials as the 3D model: gunmetal walls, chrome trim, glass.
const METAL = { top: '#9DB0C6', left: '#34445B', right: '#1F2B3D' };
const DARK = { top: '#3A4A5E', left: '#26334A', right: '#1A2536' };
const POLISHED = { top: '#DCE6F1', left: '#8C9CB1', right: '#4B5A70' };

function Faces({
  f,
  c,
}: {
  f: ReturnType<typeof box>;
  c: { top: string; left: string; right: string };
}) {
  return (
    <>
      <path d={f.right} fill={c.right} />
      <path d={f.left} fill={c.left} />
      <path d={f.top} fill={c.top} />
    </>
  );
}

function Column({
  x,
  y,
  z,
  h,
  w,
  uid,
}: {
  x: number;
  y: number;
  z: number;
  h: number;
  w: number;
  uid: string;
}) {
  const [bx, by] = xy([x, y, z]);
  const [, ty] = xy([x, y, z + h]);
  return (
    <g>
      <rect
        x={f1(bx - w / 2)}
        y={f1(ty)}
        width={w}
        height={f1(by - ty)}
        fill={`url(#${uid}-chrome)`}
      />
      <rect x={f1(bx - w * 0.75)} y={f1(ty - 1)} width={w * 1.5} height="1.4" fill="#E8EEF5" />
    </g>
  );
}

/** A vertical cylinder centred on the model axis: side band and top ellipse. */
function Cylinder({
  r,
  z,
  h,
  side,
  top,
}: {
  r: number;
  z: number;
  h: number;
  side: string;
  top: string;
}) {
  const rx = r * RX;
  const ry = r * RY;
  const y0 = -z * S;
  const y1 = -(z + h) * S;
  return (
    <>
      <path
        d={`M${f1(-rx)} ${f1(y1)}V${f1(y0)}A${f1(rx)} ${f1(ry)} 0 0 0 ${f1(rx)} ${f1(y0)}V${f1(y1)}Z`}
        fill={side}
      />
      <ellipse cx="0" cy={f1(y1)} rx={f1(rx)} ry={f1(ry)} fill={top} />
    </>
  );
}

function pediment() {
  const z0 = TH + COLH + ENT;
  const y = PZ1 + 0.15;
  const back = y - 2;
  const apex: P3 = [0, y, z0 + PED];
  const apexBack: P3 = [0, back, z0 + PED];
  return {
    front: poly([[-CW / 2, y, z0], [CW / 2, y, z0], apex]),
    slopeL: poly([[-CW / 2, y, z0], apex, apexBack, [-CW / 2, back, z0]]),
    slopeR: poly([[CW / 2, y, z0], apex, apexBack, [CW / 2, back, z0]]),
  };
}

function drumColumns(front: boolean) {
  const out: { x: number; y: number }[] = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const x = Math.cos(a) * DRUM_R;
    const y = Math.sin(a) * DRUM_R;
    if (x + y > -0.2 === front) out.push({ x, y });
  }
  return out;
}

function Dome({ uid }: { uid: string }) {
  const rx = DOME_R * RX;
  const ry = DOME_R * RY;
  const cy = -DOME_Z * S;
  const top = cy - DOME_R * STRETCH * S;
  const ribs = [-0.85, -0.5, -0.15, 0.2, 0.55, 0.85].map((t) => {
    const ex = t * rx;
    const ey = cy + Math.sqrt(Math.max(0, 1 - t * t)) * ry;
    return `M${f1(ex)} ${f1(ey)}Q${f1(t * rx * 0.8)} ${f1(top + (ey - top) * 0.12)} 0 ${f1(top)}`;
  });
  return (
    <g>
      <path
        d={`M${f1(-rx)} ${f1(cy)}A${f1(rx)} ${f1(DOME_R * STRETCH * S)} 0 0 1 ${f1(rx)} ${f1(cy)}A${f1(rx)} ${f1(ry)} 0 0 1 ${f1(-rx)} ${f1(cy)}Z`}
        fill={`url(#${uid}-glass)`}
      />
      {ribs.map((d) => (
        <path key={d} d={d} stroke="#E8EEF5" strokeWidth="0.9" fill="none" />
      ))}
      <path
        d={`M${f1(-rx)} ${f1(cy)}A${f1(rx)} ${f1(ry)} 0 0 0 ${f1(rx)} ${f1(cy)}`}
        stroke="#E8EEF5"
        strokeWidth="1.2"
        fill="none"
      />
      <rect x="-2.6" y={f1(top - 5)} width="5.2" height="5" fill={`url(#${uid}-chrome)`} />
      <path d={`M0 ${f1(top - 5)}V${f1(top - 11)}`} stroke="#E8EEF5" strokeWidth="0.8" />
    </g>
  );
}

function scanDots() {
  const rand = seeded(9);
  const out: { x: number; y: number; i: number }[] = [];
  for (let i = 0; i < 190; i++) {
    const r = rand();
    let p: P3;
    if (r < 0.3) {
      const a = rand() * Math.PI * 2;
      const e = rand() * (Math.PI / 2);
      p = [
        Math.cos(a) * Math.cos(e) * DOME_R,
        Math.sin(a) * Math.cos(e) * DOME_R,
        DOME_Z + Math.sin(e) * DOME_R * STRETCH,
      ];
    } else if (r < 0.45) {
      const a = rand() * Math.PI * 2;
      p = [Math.cos(a) * DRUM_R, Math.sin(a) * DRUM_R, DRUM_Z + rand() * (DOME_Z - DRUM_Z)];
    } else if (r < 0.8) {
      const side = rand() < 0.5 ? -1 : 1;
      p = [side * (WX0 + rand() * (WX1 - WX0)), WD / 2 - 0.3, TH + rand() * WH];
    } else {
      p = [(rand() - 0.5) * CW, PZ1, TH + rand() * (COLH + PED)];
    }
    const [x, y] = xy(p);
    out.push({ x, y, i });
  }
  return out;
}

function wireframe(): string[] {
  const lines: string[] = [];
  const edges = (cx: number, cy: number, w: number, d: number, z: number, h: number) => {
    const xs = [cx - w / 2, cx + w / 2];
    const ys = [cy - d / 2, cy + d / 2];
    for (const zz of [z, z + h]) {
      lines.push(
        line([xs[0]!, ys[0]!, zz], [xs[1]!, ys[0]!, zz]),
        line([xs[1]!, ys[0]!, zz], [xs[1]!, ys[1]!, zz]),
      );
      lines.push(
        line([xs[1]!, ys[1]!, zz], [xs[0]!, ys[1]!, zz]),
        line([xs[0]!, ys[1]!, zz], [xs[0]!, ys[0]!, zz]),
      );
    }
    for (const xx of xs) for (const yy of ys) lines.push(line([xx, yy, z], [xx, yy, z + h]));
  };
  edges(0, 0, TW, TD, 0, TH);
  for (const side of [-1, 1]) edges(side * ((WX0 + WX1) / 2), -0.3, WX1 - WX0, WD, TH, WH + ENT);
  edges(0, 0, CW, CD, TH, CH + ENT);
  const ellipse = (r: number, z: number) => {
    const rx = r * RX;
    const ry = r * RY;
    const y = -z * S;
    lines.push(
      `M${f1(-rx)} ${f1(y)}A${f1(rx)} ${f1(ry)} 0 1 0 ${f1(rx)} ${f1(y)}A${f1(rx)} ${f1(ry)} 0 1 0 ${f1(-rx)} ${f1(y)}`,
    );
  };
  ellipse(DRUM_R + 0.35, DRUM_Z);
  ellipse(DRUM_R + 0.25, DRUM_TOP);
  ellipse(DRUM_R, DOME_Z);
  for (const c of drumColumns(true))
    lines.push(line([c.x, c.y, DRUM_Z + 0.45], [c.x, c.y, DRUM_TOP]));
  return lines;
}

/** The capitol, finished, with every stage layer. */
export function BuildingDrawing({
  tag,
  uid,
  className = '',
}: {
  tag: string;
  uid: string;
  className?: string;
}) {
  const ped = pediment();
  const wingCols = (side: number) =>
    Array.from({ length: 6 }, (_, i) => side * (WX0 + 0.35 + i * ((WX1 - WX0 - 0.7) / 5)));
  const porticoCols = Array.from({ length: 8 }, (_, i) => -(CW - 0.6) / 2 + i * ((CW - 0.6) / 7));
  const wing = (side: number, i: number) => (
    <g key={`w${side}`} className="ma-el" style={{ '--i': i } as CSSProperties}>
      <Faces f={centred(WX1 - WX0, WD, -0.3, TH, WH, side * ((WX0 + WX1) / 2))} c={METAL} />
      {wingCols(side).map((x) => (
        <Column key={x} x={x} y={WD / 2 - 0.3 + 0.35} z={TH} h={WH} w={3} uid={uid} />
      ))}
      <Faces
        f={centred(WX1 - WX0 + 0.5, WD + 0.9, 0.05, TH + WH, ENT, side * ((WX0 + WX1) / 2))}
        c={POLISHED}
      />
    </g>
  );
  const scaffold: string[] = [];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const x = Math.cos(a) * (DRUM_R + 0.9);
    const y = Math.sin(a) * (DRUM_R + 0.9);
    if (x + y > -0.5) scaffold.push(line([x, y, DRUM_Z], [x, y, DOME_Z + DOME_R * STRETCH + 0.6]));
  }
  for (let z = DRUM_Z; z < DOME_Z + DOME_R * STRETCH + 0.6; z += 0.8) {
    const r = DRUM_R + 0.9;
    scaffold.push(
      `M${f1(-r * RX)} ${f1(-z * S)}A${f1(r * RX)} ${f1(r * RY)} 0 0 0 ${f1(r * RX)} ${f1(-z * S)}`,
    );
  }
  const tagAt = xy([0, 0, DOME_Z + DOME_R * STRETCH + 1.2]);

  return (
    <svg
      viewBox="-112 -132 224 196"
      className={`method-art__svg ${className}`}
      aria-hidden="true"
      focusable="false"
      xmlns="http://www.w3.org/2000/svg"
    >
      <Defs uid={uid} />

      <g className="ma-layer ma-solid">
        <g className="ma-el" style={{ '--i': 0 } as CSSProperties}>
          <Faces f={centred(TW, TD, 0, 0, TH)} c={DARK} />
          {[0, 1, 2].map((i) => (
            <Faces
              key={i}
              f={centred(5.4 - i * 0.4, 0.45, TD / 2 + 0.9 - i * 0.45, (i * TH) / 3, TH / 3)}
              c={DARK}
            />
          ))}
        </g>
        {wing(-1, 1)}
        <g className="ma-el" style={{ '--i': 2 } as CSSProperties}>
          <Faces f={centred(CW, CD, 0, TH, CH)} c={METAL} />
          <Faces f={centred(CW + 0.5, CD + 0.5, 0, TH + CH, ENT)} c={POLISHED} />
        </g>
        <g className="ma-el" style={{ '--i': 4 } as CSSProperties}>
          <Cylinder
            r={DRUM_R + 0.4}
            z={DRUM_Z}
            h={0.45}
            side={`url(#${uid}-chrome)`}
            top="#9DB0C6"
          />
          {drumColumns(false).map((c, i) => (
            <Column key={`b${i}`} x={c.x} y={c.y} z={DRUM_Z + 0.45} h={1.7} w={2} uid={uid} />
          ))}
          <Cylinder
            r={DRUM_R - 0.35}
            z={DRUM_Z + 0.45}
            h={1.7}
            side={`url(#${uid}-glass)`}
            top="#4F8FC4"
          />
          <path
            d={`M${f1(-(DRUM_R - 0.45) * RX)} ${f1(-(DRUM_Z + 0.9) * S)}A${f1((DRUM_R - 0.45) * RX)} ${f1((DRUM_R - 0.45) * RY)} 0 0 0 ${f1((DRUM_R - 0.45) * RX)} ${f1(-(DRUM_Z + 0.9) * S)}`}
            className="ta-band"
            style={{ '--i': 0 } as CSSProperties}
          />
          {drumColumns(true).map((c, i) => (
            <Column key={`f${i}`} x={c.x} y={c.y} z={DRUM_Z + 0.45} h={1.7} w={2.2} uid={uid} />
          ))}
          <Cylinder
            r={DRUM_R + 0.25}
            z={DRUM_TOP}
            h={0.25}
            side={`url(#${uid}-chrome)`}
            top="#DCE6F1"
          />
          <Cylinder
            r={DRUM_R}
            z={DRUM_TOP + 0.25}
            h={0.55}
            side={`url(#${uid}-chrome)`}
            top="#9DB0C6"
          />
        </g>
        <g className="ma-el" style={{ '--i': 5 } as CSSProperties}>
          <Dome uid={uid} />
          <circle
            cx="0"
            cy={f1(-(DOME_Z + DOME_R * STRETCH + 0.25) * S)}
            r="6"
            className="ta-light"
            fill="#A8D6FF"
            filter={`url(#${uid}-glow)`}
          />
        </g>
        {wing(1, 1)}
        <g className="ma-el" style={{ '--i': 3 } as CSSProperties}>
          <Faces
            f={centred(CW - 0.2, PZ1 - CD / 2 + 0.3, (CD / 2 + PZ1) / 2, TH + COLH, ENT)}
            c={POLISHED}
          />
          <path d={ped.slopeL} fill="#8C9CB1" />
          <path d={ped.slopeR} fill="#DCE6F1" />
          <path d={ped.front} fill={`url(#${uid}-glass)`} stroke="#F4F8FC" strokeWidth="0.6" />
          {porticoCols.map((x) => (
            <Column key={x} x={x} y={PZ1 - 0.2} z={TH} h={COLH} w={3.4} uid={uid} />
          ))}
        </g>
      </g>

      {/* 03 Simulate: thermal wash */}
      <g className="ma-layer ma-heat">
        {[
          centred(WX1 - WX0, WD, -0.3, TH, WH, -(WX0 + WX1) / 2),
          centred(CW, CD, 0, TH, CH),
          centred(WX1 - WX0, WD, -0.3, TH, WH, (WX0 + WX1) / 2),
        ].map((f, i) => (
          <g key={i}>
            <path d={f.left} fill={`url(#${uid}-heat)`} />
            <path d={f.right} fill={`url(#${uid}-heat)`} />
          </g>
        ))}
        <path
          d={`M${f1(-DOME_R * RX)} ${f1(-DOME_Z * S)}A${f1(DOME_R * RX)} ${f1(DOME_R * STRETCH * S)} 0 0 1 ${f1(DOME_R * RX)} ${f1(-DOME_Z * S)}Z`}
          fill={`url(#${uid}-heat)`}
        />
      </g>

      {/* 02 Model: wireframe that draws itself, with clash markers */}
      <g className="ma-layer ma-wire">
        {wireframe().map((d, i) => (
          <path
            key={i}
            d={d}
            pathLength={1}
            className="ma-wire-line"
            style={{ '--i': i % 40 } as CSSProperties}
          />
        ))}
      </g>
      <g className="ma-layer ma-clash">
        {[
          xy([1.2, PZ1, TH + COLH]),
          xy([DRUM_R * 0.7, DRUM_R * 0.7, DRUM_Z + 1.2]),
          xy([-5, WD / 2, TH + WH]),
        ].map(([x, y], i) => (
          <g key={i}>
            <circle cx={f1(x)} cy={f1(y)} r="7" className="ma-clash-ring" />
            <circle cx={f1(x)} cy={f1(y)} r="2.4" fill="#E9A23B" />
          </g>
        ))}
      </g>

      {/* 01 Scan: point cloud */}
      <g className="ma-layer ma-scan">
        {scanDots().map((d) => (
          <circle
            key={d.i}
            cx={f1(d.x)}
            cy={f1(d.y)}
            r={d.i % 7 === 0 ? 1.3 : 0.9}
            fill={d.i % 7 === 0 ? '#FFFFFF' : '#BFE3FF'}
          />
        ))}
      </g>

      {/* 05 Build: scaffold around the drum and dome */}
      <g className="ma-layer ma-scaffold">
        {scaffold.map((d, i) => (
          <path key={i} d={d} stroke="#C9D2DE" strokeOpacity="0.75" strokeWidth="0.8" fill="none" />
        ))}
      </g>

      {/* 06 Verify: as-built tag */}
      <g className="ma-layer ma-tag">
        <rect x="18" y={f1(tagAt[1] - 8)} width="88" height="14" rx="3" fill="#8FD3FF" />
        <text
          x="62"
          y={f1(tagAt[1] + 1.8)}
          textAnchor="middle"
          className="ma-tag-text"
          fill="#0F1B2D"
        >
          {tag}
        </text>
        <path d={`M4 ${f1(tagAt[1] - 1)}H18`} stroke="#8FD3FF" strokeWidth="0.8" />
      </g>

      {/* 04 Plan: one schedule bar per stage */}
      <g className="ma-layer ma-gantt" transform="translate(-106 -124)">
        <path d="M0 -4H70" stroke="#C9D2DE" strokeOpacity="0.3" />
        {[
          [0, 10],
          [7, 20],
          [17, 30],
          [26, 40],
          [34, 60],
          [56, 70],
        ].map(([a, b], i) => (
          <rect
            key={i}
            x={a}
            y={i * 3.6}
            width={b! - a!}
            height="2.2"
            rx="1"
            className="ma-bar"
            style={{ '--i': i } as CSSProperties}
          />
        ))}
      </g>
    </svg>
  );
}

export function MethodArt({ names, tag }: { names: string[]; tag: string }) {
  return (
    <MethodArtController names={names} tag={tag}>
      <BuildingDrawing tag={tag} uid="ta-method" />
    </MethodArtController>
  );
}
