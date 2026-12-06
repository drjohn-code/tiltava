import type { CSSProperties } from 'react';
import { ScrollProgress } from './ScrollProgress';

/**
 * Building services drawing themselves through a section of the building
 * (§7.8) as the reader scrolls (`--p`): water (pale steel), ventilation
 * (mist) and power (cyan). Where they meet, nodes light: the digital model
 * checking that the routes don't clash. The section is a glass building on
 * an arcade of chrome columns. Decorative, with a text legend.
 */
const FLOORS = [0, 1, 2];
const X0 = 20;
const X1 = 300;
const BASE = 210;
const FH = 56; // floor height
const ROOF = BASE - FH * 3;

function riser(x: number, color: string, i: number) {
  return { d: `M${x} ${BASE + 18}V${ROOF + 6}`, color, i };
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
    { d: `M${X0 + 10} ${BASE + 18}H110V${ROOF + 10}`, color: '#8FD3FF', i: 0 },
    ...FLOORS.map((f, k) => ({
      d: `M110 ${BASE - f * FH - 28}H${X0 + 12}`,
      color: '#8FD3FF',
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

  const group = (lines: { d: string; color: string; i: number }[], kind: string, start: number) => (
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
          style={{ '--k': (start + l.i * 0.06).toFixed(2) } as CSSProperties}
        />
      ))}
    </g>
  );

  return (
    <ScrollProgress className="systems-art">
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
        {group(air, 'air', 0.22)}
        {group(power, 'power', 0.44)}

        {nodes.map(([x, y], i) => (
          <g
            key={i}
            className="sys-node"
            style={{ '--k': (0.7 + i * 0.03).toFixed(2) } as CSSProperties}
          >
            <circle cx={x} cy={y} r="9" fill="none" stroke="#8FD3FF" className="sys-node__ring" />
            <circle cx={x} cy={y} r="3.2" fill="#FFFFFF" />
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
          <span aria-hidden="true" className="inline-block h-0.5 w-6 bg-[#8fd3ff]" /> {legend.power}
        </li>
      </ul>
    </ScrollProgress>
  );
}
