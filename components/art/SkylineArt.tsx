import type { CSSProperties } from 'react';
import { ScrollProgress } from './ScrollProgress';

/**
 * Where we build: Greater Vancouver, Greater Toronto and Lithuania as three
 * night skylines in glass and chrome, linked by one route. As the reader
 * scrolls in (`--p`), the route draws from city to city, the buildings rise
 * and their lights come on. Landmark cues: the North Shore mountains, a
 * lakeshore needle tower, and Vilnius's castle hill with its baroque spires.
 * Decorative: the city names are HTML below the drawing.
 */
type Tower = [x: number, w: number, h: number, crown?: 'spire' | 'dome' | 'step'];

const GROUND = 200;

function Building({ t, k, uid }: { t: Tower; k: number; uid: string }) {
  const [x, w, h, crown] = t;
  const y = GROUND - h;
  const rows = Math.max(1, Math.floor((h - 12) / 9));
  return (
    <g className="sky-rise" style={{ '--k': k.toFixed(2) } as CSSProperties}>
      <rect x={x} y={y} width={w} height={h} fill={`url(#${uid}-glass)`} />
      <rect x={x} y={y} width={w} height="2.5" fill="#E8EEF5" />
      <path
        d={`M${x + 0.5} ${y}V${GROUND}M${x + w - 0.5} ${y}V${GROUND}`}
        stroke="#C9D3DF"
        strokeOpacity="0.65"
      />
      {Array.from({ length: rows }, (_, r) => (
        <path
          key={r}
          d={`M${x + 3} ${y + 9 + r * 9}H${x + w - 3}`}
          className="sky-light"
          style={{ '--k': (k + 0.15 + r * 0.025).toFixed(2) } as CSSProperties}
        />
      ))}
      {crown === 'spire' && (
        <path d={`M${x + w / 2} ${y - 18}V${y}`} stroke="#E8EEF5" strokeWidth="1.5" />
      )}
      {crown === 'dome' && (
        <path
          d={`M${x + 1} ${y}A${w / 2 - 1} ${w / 2 - 1} 0 0 1 ${x + w - 1} ${y}Z`}
          fill={`url(#${uid}-glass)`}
          stroke="#E8EEF5"
        />
      )}
      {crown === 'step' && (
        <rect
          x={x + w * 0.2}
          y={y - 8}
          width={w * 0.6}
          height="8"
          fill={`url(#${uid}-glass)`}
          stroke="#C9D3DF"
          strokeOpacity="0.6"
        />
      )}
    </g>
  );
}

const VANCOUVER: Tower[] = [
  [40, 22, 70],
  [66, 18, 104, 'spire'],
  [88, 26, 88],
  [118, 20, 124, 'step'],
  [142, 28, 96],
  [174, 18, 78],
  [196, 24, 110, 'spire'],
  [224, 22, 72],
];
const TORONTO: Tower[] = [
  [360, 24, 84],
  [388, 20, 112, 'step'],
  [446, 26, 120],
  [476, 22, 96, 'spire'],
  [502, 28, 134, 'step'],
  [534, 20, 88],
  [558, 24, 104],
];
const VILNIUS: Tower[] = [
  [770, 26, 58, 'dome'],
  [800, 14, 92, 'spire'],
  [818, 14, 92, 'spire'],
  [842, 30, 64],
  [876, 22, 80, 'step'],
  [902, 28, 70],
];

export function SkylineArt({ uid = 'sky' }: { uid?: string }) {
  const cities = [
    { towers: VANCOUVER, k0: 0.05, cx: 150 },
    { towers: TORONTO, k0: 0.3, cx: 480 },
    { towers: VILNIUS, k0: 0.55, cx: 830 },
  ];
  return (
    <ScrollProgress className="skyline-art">
      <svg
        viewBox="0 0 960 230"
        className="h-auto w-full"
        aria-hidden="true"
        focusable="false"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={`${uid}-glass`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#5E9CCB" stopOpacity="0.85" />
            <stop offset="1" stopColor="#1C3D63" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id={`${uid}-mount`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#3A4E6B" />
            <stop offset="1" stopColor="#1B2A40" />
          </linearGradient>
        </defs>

        {/* Vancouver: the North Shore mountains behind the towers */}
        <path
          d="M10 200L58 120L92 150L136 92L178 140L214 108L262 160L292 200Z"
          fill={`url(#${uid}-mount)`}
        />
        <path
          d="M120 106L136 92L150 104M200 120L214 108L228 120"
          stroke="#E8EEF5"
          strokeOpacity="0.7"
          fill="none"
        />

        {/* Toronto: lakeshore and the needle tower */}
        <g className="sky-rise" style={{ '--k': '0.32' } as CSSProperties}>
          <path d="M422 200L425 66H429L432 200Z" fill="#C9D3DF" />
          <ellipse cx="427" cy="92" rx="9" ry="5" fill={`url(#${uid}-glass)`} stroke="#E8EEF5" />
          <path d="M427 66V40" stroke="#E8EEF5" strokeWidth="1.2" />
          <circle cx="427" cy="92" r="2" className="sky-light-dot" />
        </g>
        <path d="M330 214H630" stroke="#4F8FC4" strokeOpacity="0.5" strokeDasharray="6 5" />

        {/* Vilnius: castle hill with its tower, then the town */}
        <path
          d="M670 200C690 170 720 150 744 150C760 150 768 176 772 200Z"
          fill={`url(#${uid}-mount)`}
        />
        <g className="sky-rise" style={{ '--k': '0.56' } as CSSProperties}>
          <rect
            x="728"
            y="124"
            width="16"
            height="28"
            fill={`url(#${uid}-glass)`}
            stroke="#E8EEF5"
            strokeOpacity="0.8"
          />
          <path d="M728 124v-4h4v4h4v-4h4v4h4v-4" stroke="#E8EEF5" fill="none" />
        </g>
        <path
          d="M660 214C720 208 800 220 950 212"
          stroke="#4F8FC4"
          strokeOpacity="0.5"
          fill="none"
        />

        {cities.map((c) =>
          c.towers.map((t, i) => (
            <Building key={`${c.cx}-${i}`} t={t} k={c.k0 + i * 0.03} uid={uid} />
          )),
        )}

        <path d={`M0 ${GROUND}H960`} stroke="#C9D3DF" strokeOpacity="0.5" />

        {/* The route between the three offices */}
        <path
          d="M150 30C260 0 370 0 480 30C620 0 730 0 830 30"
          pathLength={1}
          className="sky-route"
          fill="none"
        />
        {cities.map((c, i) => (
          <g
            key={c.cx}
            className="sky-pin"
            style={{ '--k': (0.1 + i * 0.3).toFixed(2) } as CSSProperties}
          >
            <circle cx={c.cx} cy="30" r="9" fill="none" stroke="#8FD3FF" strokeOpacity="0.6" />
            <circle cx={c.cx} cy="30" r="3.5" fill="#FFFFFF" />
          </g>
        ))}
      </svg>
    </ScrollProgress>
  );
}
