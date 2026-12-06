import type { CSSProperties } from 'react';
import { InView } from './InView';

/**
 * Building services drawing themselves through a section of the building
 * (§7.8): water (pale steel), ventilation (mist) and power (amber). Where
 * they meet, nodes pulse once: the digital model checking that the routes
 * don't clash. Drawn on a dark section; decorative, with a text legend.
 */
const FLOORS = [0, 1, 2];
const X0 = 20;
const X1 = 300;
const BASE = 210;
const FH = 56; // floor height
const ROOF = BASE - FH * 3;

function riser(x: number, color: string, i: number, extra = '') {
  return { d: `M${x} ${BASE + 18}V${ROOF + 6}${extra}`, color, i };
}

export function SystemsArt({ legend }: { legend: { water: string; air: string; power: string } }) {
  const water = [
    riser(70, '#C9D2DE', 0),
    ...FLOORS.map((f, k) => ({
      d: `M70 ${BASE - f * FH - 14}H150v10`,
      color: '#C9D2DE',
      i: 1 + k,
    })),
  ];
  const air = [
    { d: `M250 ${ROOF - 14}V${BASE - 10}`, color: '#A9B4C4', i: 0 },
    ...FLOORS.map((f, k) => ({
      d: `M250 ${BASE - f * FH - FH + 12}H170`,
      color: '#A9B4C4',
      i: 1 + k,
    })),
  ];
  const power = [
    { d: `M${X0 + 10} ${BASE + 18}H110V${ROOF + 10}`, color: '#E9A23B', i: 0 },
    ...FLOORS.map((f, k) => ({
      d: `M110 ${BASE - f * FH - 28}H${X0 + 12}`,
      color: '#E9A23B',
      i: 1 + k,
    })),
  ];
  const nodes: [number, number][] = [
    [70, BASE - 14],
    [110, BASE - 28],
    [250, BASE - FH + 12],
    [70, BASE - FH - 14],
    [110, BASE - FH - 28],
    [250, BASE - 2 * FH + 12],
    [250, ROOF - 14],
  ];

  const group = (lines: { d: string; color: string; i: number }[], kind: string, delay: number) => (
    <g className={`sys-lines sys-${kind}`}>
      {lines.map((l) => (
        <path
          key={l.d}
          d={l.d}
          pathLength={1}
          stroke={l.color}
          strokeWidth={kind === 'air' ? 5 : 2}
          strokeOpacity={kind === 'air' ? 0.55 : 1}
          fill="none"
          strokeLinecap="round"
          className="sys-line"
          style={{ '--d': `${delay + l.i * 0.18}s` } as CSSProperties}
        />
      ))}
    </g>
  );

  return (
    <InView className="systems-art" threshold={0.35}>
      <svg
        viewBox="0 0 320 250"
        className="h-auto w-full"
        aria-hidden="true"
        focusable="false"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Section through the building: ground, floors, roof, plant */}
        <path d={`M0 ${BASE + 26}H320`} stroke="#C9D2DE" strokeOpacity="0.4" />
        <rect
          x={X0}
          y={ROOF}
          width={X1 - X0}
          height={BASE - ROOF + 26}
          fill="none"
          stroke="#C9D2DE"
          strokeOpacity="0.55"
          strokeWidth="1.5"
        />
        {FLOORS.map((f) => (
          <path
            key={f}
            d={`M${X0} ${BASE - f * FH}H${X1}`}
            stroke="#C9D2DE"
            strokeOpacity="0.35"
            strokeWidth="3"
          />
        ))}
        <path d={`M${X0} ${ROOF}H${X1}`} stroke="#C9D2DE" strokeOpacity="0.55" strokeWidth="3" />
        <rect
          x="226"
          y={ROOF - 26}
          width="48"
          height="22"
          rx="2"
          fill="#1B2A40"
          stroke="#A9B4C4"
          strokeOpacity="0.7"
        />
        <rect
          x="40"
          y={BASE + 4}
          width="56"
          height="18"
          rx="2"
          fill="#1B2A40"
          stroke="#C9D2DE"
          strokeOpacity="0.6"
        />

        {group(water, 'water', 0)}
        {group(air, 'air', 0.45)}
        {group(power, 'power', 0.9)}

        {nodes.map(([x, y], i) => (
          <g key={i} className="sys-node" style={{ '--d': `${1.6 + i * 0.12}s` } as CSSProperties}>
            <circle cx={x} cy={y} r="9" fill="none" stroke="#E9A23B" className="sys-node__ring" />
            <circle cx={x} cy={y} r="3.2" fill="#E9A23B" />
          </g>
        ))}
      </svg>
      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 mono-label text-mist">
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="inline-block h-0.5 w-6 bg-line" /> {legend.water}
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="inline-block h-1.5 w-6 bg-mist/60" /> {legend.air}
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="inline-block h-0.5 w-6 bg-amber" /> {legend.power}
        </li>
      </ul>
    </InView>
  );
}
