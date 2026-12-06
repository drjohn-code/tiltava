import type { CSSProperties } from 'react';
import { iso, seeded, type P3 } from '@/components/iso/iso-kit';
import { MethodArtController } from './MethodArtController';

/**
 * The Tiltava building as an isometric drawing, the same design as the 3D
 * scene (components/three/building.ts): a stepped podium, a chrome colonnade
 * around an arched glass ground floor, an entablature, seven glass floors
 * with chrome fins (setting back after the fourth) and a ribbed glass dome.
 *
 * Every stage of "How we build" is a layer; `data-step` on the wrapper picks
 * what shows (globals.css, "Method art"). It is also the hero's still image
 * (TowerDrawing), shown finished.
 */
const S = 15;
const { xy, poly, line, box } = iso(S);

const W = 6;
const D = 4;
const STEP = 0.15;
const PODIUM = STEP * 3;
const COL_TOP = PODIUM + 2.66;
const ENTAB = 0.38;
const BASE_TOP = COL_TOP + ENTAB;
const FH = 0.9;
const FLOORS = 7;
const TOWER_TOP = BASE_TOP + FLOORS * FH;
const R = 1.15;
const DRUM = 0.45;

const floorSize = (i: number): [number, number] =>
  i < 4 ? [W - 0.4, D - 0.4] : [W - 1.6, D - 1.2];
const centred = (w: number, d: number, z: number, h: number) => box([-w / 2, -d / 2, z], [w, d, h]);
const s = (v: number) => v.toFixed(1);

function Defs({ uid }: { uid: string }) {
  return (
    <defs>
      <linearGradient id={`${uid}-chrome`} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#5D6B80" />
        <stop offset="0.35" stopColor="#F4F8FC" />
        <stop offset="0.55" stopColor="#B7C3D2" />
        <stop offset="1" stopColor="#4E5B6E" />
      </linearGradient>
      <linearGradient id={`${uid}-glass-l`} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#7FB8E6" stopOpacity="0.75" />
        <stop offset="1" stopColor="#2E5F8F" stopOpacity="0.65" />
      </linearGradient>
      <linearGradient id={`${uid}-glass-r`} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#4E86B8" stopOpacity="0.7" />
        <stop offset="1" stopColor="#1C3D63" stopOpacity="0.7" />
      </linearGradient>
      <linearGradient id={`${uid}-heat`} x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#FF7A3D" stopOpacity="0.8" />
        <stop offset="0.5" stopColor="#C04FD0" stopOpacity="0.55" />
        <stop offset="1" stopColor="#3D8BFF" stopOpacity="0.6" />
      </linearGradient>
      <filter id={`${uid}-glow`} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="2.2" />
      </filter>
    </defs>
  );
}

function Faces({
  f,
  top,
  left,
  right,
}: {
  f: ReturnType<typeof box>;
  top: string;
  left: string;
  right: string;
}) {
  return (
    <>
      <path d={f.right} fill={right} />
      <path d={f.left} fill={left} />
      <path d={f.top} fill={top} />
    </>
  );
}

/** A column seen from the corner: a chrome shaft with base and capital. */
function Column({ x, y, uid }: { x: number; y: number; uid: string }) {
  const [bx, by] = xy([x, y, PODIUM]);
  const [, ty] = xy([x, y, COL_TOP]);
  return (
    <g>
      <rect
        x={s(bx - 3.6)}
        y={s(ty)}
        width="7.2"
        height={s(by - ty)}
        fill={`url(#${uid}-chrome)`}
      />
      <rect x={s(bx - 5.2)} y={s(by - 2)} width="10.4" height="2" fill="#C9D3DF" />
      <rect x={s(bx - 5.4)} y={s(ty)} width="10.8" height="2.2" fill="#E8EEF5" />
    </g>
  );
}

function arch(cx: number, yPlane: number, zc: number, r: number): string {
  const pts: P3[] = [[cx - r, yPlane, zc - 1.35]];
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI - (i / 12) * Math.PI;
    pts.push([cx + r * Math.cos(a), yPlane, zc + r * Math.sin(a)]);
  }
  pts.push([cx + r, yPlane, zc - 1.35]);
  return poly(pts);
}

function scanDots() {
  const rand = seeded(5);
  const out: { x: number; y: number; i: number }[] = [];
  for (let i = 0; i < 170; i++) {
    const r = rand();
    let p: P3;
    if (r < 0.7) {
      const f = Math.floor(rand() * FLOORS);
      const [fw, fd] = floorSize(f);
      const z = BASE_TOP + f * FH + rand() * FH;
      p = rand() < 0.55 ? [-fw / 2 + rand() * fw, fd / 2, z] : [fw / 2, -fd / 2 + rand() * fd, z];
    } else if (r < 0.85) {
      const a = rand() * Math.PI * 2;
      const e = rand() * (Math.PI / 2);
      p = [
        Math.cos(a) * Math.cos(e) * R,
        Math.sin(a) * Math.cos(e) * R,
        TOWER_TOP + DRUM + Math.sin(e) * R,
      ];
    } else {
      p = [-W / 2 + rand() * W, D / 2 + 0.25, PODIUM + rand() * 2.6];
    }
    const [x, y] = xy(p);
    out.push({ x, y, i });
  }
  return out;
}

function wireframe(): string[] {
  const lines: string[] = [];
  const edges = (w: number, d: number, z: number, h: number) => {
    const xs = [-w / 2, w / 2];
    const ys = [-d / 2, d / 2];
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
  edges(W + 1.6, D + 1.6, 0, PODIUM);
  edges(W + 0.75, D + 0.75, COL_TOP, ENTAB);
  for (let i = 0; i < FLOORS; i++) edges(...floorSize(i), BASE_TOP + i * FH, FH);
  for (let k = 0; k < 7; k++) {
    const x = -W / 2 - 0.25 + k * ((W + 0.5) / 6);
    lines.push(line([x, D / 2 + 0.25, PODIUM], [x, D / 2 + 0.25, COL_TOP]));
  }
  return lines;
}

function Dome({ uid }: { uid: string }) {
  const [cx, cy] = xy([0, 0, TOWER_TOP + DRUM]);
  const [, by] = xy([0, 0, TOWER_TOP]);
  const rx = R * 1.2247 * S;
  const ry = R * 0.7071 * S;
  const top = cy - R * S;
  const ribs = [-0.8, -0.4, 0, 0.4, 0.8].map((t) => {
    const ex = cx + t * rx;
    const ey = cy + Math.sqrt(Math.max(0, 1 - t * t)) * ry;
    return `M${s(ex)} ${s(ey)}Q${s(cx + t * rx * 0.75)} ${s(top + (ey - top) * 0.15)} ${s(cx)} ${s(top)}`;
  });
  return (
    <g>
      <path
        d={`M${s(cx - rx)} ${s(by)}V${s(cy)}A${s(rx)} ${s(ry)} 0 0 0 ${s(cx + rx)} ${s(cy)}V${s(by)}A${s(rx)} ${s(ry)} 0 0 1 ${s(cx - rx)} ${s(by)}Z`}
        fill={`url(#${uid}-glass-r)`}
      />
      <path
        d={`M${s(cx - rx)} ${s(cy)}A${s(rx)} ${s(R * S)} 0 0 1 ${s(cx + rx)} ${s(cy)}A${s(rx)} ${s(ry)} 0 0 1 ${s(cx - rx)} ${s(cy)}Z`}
        fill={`url(#${uid}-glass-l)`}
      />
      {ribs.map((d) => (
        <path key={d} d={d} stroke="#E8EEF5" strokeWidth="1" fill="none" />
      ))}
      <path
        d={`M${s(cx - rx)} ${s(cy)}A${s(rx)} ${s(ry)} 0 0 0 ${s(cx + rx)} ${s(cy)}`}
        stroke="#E8EEF5"
        strokeWidth="1.4"
        fill="none"
      />
      <rect x={s(cx - 3)} y={s(top - 7)} width="6" height="7" fill="#A8D6FF" />
      <circle
        cx={s(cx)}
        cy={s(top - 4)}
        r="7"
        fill="#A8D6FF"
        className="ta-light"
        filter={`url(#${uid}-glow)`}
      />
    </g>
  );
}

/** The finished building and every stage layer. */
export function TowerDrawing({
  tag,
  uid,
  className = '',
}: {
  tag: string;
  uid: string;
  className?: string;
}) {
  const core = centred(W - 0.5, D - 0.5, PODIUM, COL_TOP - PODIUM);
  const scaffoldY = D / 2 + 0.6;
  return (
    <svg
      viewBox="-125 -235 250 345"
      className={`method-art__svg ${className}`}
      aria-hidden="true"
      focusable="false"
      xmlns="http://www.w3.org/2000/svg"
    >
      <Defs uid={uid} />
      <path
        d={poly([
          [-W / 2 - 1.6, -D / 2 - 1.6, 0],
          [W / 2 + 1.6, -D / 2 - 1.6, 0],
          [W / 2 + 1.6, D / 2 + 1.6, 0],
          [-W / 2 - 1.6, D / 2 + 1.6, 0],
        ])}
        fill="none"
        stroke="#8FB8E0"
        strokeOpacity="0.35"
        strokeDasharray="3 4"
      />

      {/* Real building, assembled in construction order (--i) */}
      <g className="ma-layer ma-solid">
        {[0, 1, 2].map((i) => (
          <g key={`p${i}`} className="ma-el" style={{ '--i': 0 } as CSSProperties}>
            <Faces
              f={centred(W + 1.6 - i * 0.4, D + 1.6 - i * 0.4, i * STEP, STEP)}
              top="#3A4A5E"
              left="#26334A"
              right="#1A2536"
            />
          </g>
        ))}
        <g className="ma-el" style={{ '--i': 1 } as CSSProperties}>
          <Faces
            f={core}
            top="#2E5F8F"
            left={`url(#${uid}-glass-l)`}
            right={`url(#${uid}-glass-r)`}
          />
          {[-2.2, -1.3, -0.4, 0.5, 1.4, 2.3].map((x) => (
            <path
              key={x}
              d={arch(x, (D - 0.5) / 2, PODIUM + 1.9, 0.32)}
              className="ta-arch"
              stroke="#E8EEF5"
              strokeWidth="0.9"
            />
          ))}
          {Array.from({ length: 7 }, (_, k) => -W / 2 - 0.25 + k * ((W + 0.5) / 6)).map((x) => (
            <Column key={`f${x}`} x={x} y={D / 2 + 0.25} uid={uid} />
          ))}
          {Array.from({ length: 4 }, (_, k) => -D / 2 - 0.25 + (k + 1) * ((D + 0.5) / 5)).map(
            (y) => (
              <Column key={`s${y}`} x={W / 2 + 0.25} y={y} uid={uid} />
            ),
          )}
        </g>
        <g className="ma-el" style={{ '--i': 2 } as CSSProperties}>
          <Faces
            f={centred(W + 0.75, D + 0.75, COL_TOP, ENTAB - 0.1)}
            top="#E8EEF5"
            left="#AEB9C7"
            right="#7D8A9C"
          />
          <Faces
            f={centred(W + 1.0, D + 1.0, COL_TOP + ENTAB - 0.1, 0.1)}
            top="#F4F8FC"
            left="#C9D3DF"
            right="#93A0B2"
          />
        </g>
        {Array.from({ length: FLOORS }, (_, i) => {
          const [fw, fd] = floorSize(i);
          const z = BASE_TOP + i * FH;
          const fins: string[] = [];
          for (let x = -fw / 2; x <= fw / 2 + 1e-6; x += 0.46)
            fins.push(line([x, fd / 2 + 0.03, z], [x, fd / 2 + 0.03, z + FH - 0.08]));
          for (let y = -fd / 2; y <= fd / 2 + 1e-6; y += 0.46)
            fins.push(line([fw / 2 + 0.03, y, z], [fw / 2 + 0.03, y, z + FH - 0.08]));
          return (
            <g key={`fl${i}`} className="ma-el" style={{ '--i': 3 + i } as CSSProperties}>
              <Faces
                f={centred(fw, fd, z, FH - 0.08)}
                top="#5B8DBA"
                left={`url(#${uid}-glass-l)`}
                right={`url(#${uid}-glass-r)`}
              />
              <path d={fins.join('')} stroke="#DCE4EE" strokeOpacity="0.75" strokeWidth="0.8" />
              <Faces
                f={centred(fw + 0.18, fd + 0.18, z + FH - 0.08, 0.08)}
                top="#F4F8FC"
                left="#B7C3D2"
                right="#7D8A9C"
              />
            </g>
          );
        })}
        <g className="ma-el" style={{ '--i': 10 } as CSSProperties}>
          <Dome uid={uid} />
        </g>
      </g>

      {/* Lights: ceiling bands on every floor and the arches */}
      <g className="ma-layer ma-lights">
        {Array.from({ length: FLOORS }, (_, i) => {
          const [fw, fd] = floorSize(i);
          const z = BASE_TOP + i * FH + FH - 0.28;
          return (
            <path
              key={i}
              d={
                line([-fw / 2 + 0.1, fd / 2 + 0.02, z], [fw / 2, fd / 2 + 0.02, z]) +
                line([fw / 2 + 0.02, fd / 2, z], [fw / 2 + 0.02, -fd / 2 + 0.1, z])
              }
              className="ta-band"
              style={{ '--i': i } as CSSProperties}
            />
          );
        })}
      </g>

      {/* 03 Simulate: thermal wash over the floors */}
      <g className="ma-layer ma-heat">
        {Array.from({ length: FLOORS }, (_, i) => {
          const [fw, fd] = floorSize(i);
          const f = centred(fw, fd, BASE_TOP + i * FH, FH - 0.08);
          return (
            <g key={i}>
              <path d={f.left} fill={`url(#${uid}-heat)`} />
              <path d={f.right} fill={`url(#${uid}-heat)`} />
            </g>
          );
        })}
        <path d={core.left} fill={`url(#${uid}-heat)`} />
        <path d={core.right} fill={`url(#${uid}-heat)`} />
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
          xy([1.2, D / 2, BASE_TOP + 1.4]),
          xy([W / 2 - 0.2, 0.4, BASE_TOP + 4.2]),
          xy([-0.8, D / 2 + 0.1, COL_TOP]),
        ].map(([x, y], i) => (
          <g key={i}>
            <circle cx={s(x)} cy={s(y)} r="8" className="ma-clash-ring" />
            <circle cx={s(x)} cy={s(y)} r="2.6" fill="#E9A23B" />
          </g>
        ))}
      </g>

      {/* 01 Scan: point cloud */}
      <g className="ma-layer ma-scan">
        {scanDots().map((d) => (
          <circle
            key={d.i}
            cx={s(d.x)}
            cy={s(d.y)}
            r={d.i % 7 === 0 ? 1.5 : 1}
            fill={d.i % 7 === 0 ? '#FFFFFF' : '#BFE3FF'}
          />
        ))}
      </g>

      {/* 05 Build: scaffold in front of the tower */}
      <g className="ma-layer ma-scaffold">
        {Array.from({ length: 7 }, (_, k) => -W / 2 - 0.2 + (k * (W + 0.4)) / 6).map((x) => (
          <path
            key={x}
            d={line([x, scaffoldY, BASE_TOP], [x, scaffoldY, TOWER_TOP + 0.5])}
            stroke="#C9D2DE"
            strokeOpacity="0.8"
            strokeWidth="1"
          />
        ))}
        {Array.from({ length: FLOORS + 1 }, (_, i) => BASE_TOP + i * FH).map((z) => (
          <path
            key={z}
            d={line([-W / 2 - 0.2, scaffoldY, z], [W / 2 + 0.2, scaffoldY, z])}
            stroke="#C9D2DE"
            strokeOpacity="0.8"
            strokeWidth="1"
          />
        ))}
      </g>

      {/* 06 Verify: as-built tag */}
      <g className="ma-layer ma-tag">
        <rect x="8" y="-205" width="114" height="17" rx="3" fill="#8FD3FF" />
        <text x="65" y="-193.5" textAnchor="middle" className="ma-tag-text" fill="#0F1B2D">
          {tag}
        </text>
        <path
          d={`M${s(xy([0.3, 0, TOWER_TOP + 1.8])[0])} -188L8 -188`}
          stroke="#8FD3FF"
          strokeWidth="1"
        />
      </g>

      {/* 04 Plan: one schedule bar per stage */}
      <g className="ma-layer ma-gantt" transform="translate(-110 78)">
        <path d="M0 -5H220" stroke="#C9D2DE" strokeOpacity="0.3" />
        {[
          [0, 28],
          [18, 58],
          [48, 86],
          [74, 116],
          [100, 192],
          [180, 220],
        ].map(([a, b], i) => (
          <rect
            key={i}
            x={a}
            y={i * 4.5}
            width={b! - a!}
            height="2.6"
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
      <TowerDrawing tag={tag} uid="ta-method" />
    </MethodArtController>
  );
}
