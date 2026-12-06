import type { CSSProperties } from 'react';

/**
 * Construction particles: steel sections, bolts, rebar, survey targets, grid
 * bubbles, level datums and glass shards, floating in three depth layers
 * behind a section. Server-rendered SVG (deterministic per `seed`, so server
 * and client agree), decorative and hidden from assistive tech.
 *
 * Motion is CSS only (globals.css, `.cf`): each particle drifts with the
 * section's own scroll through the viewport (scroll-driven animation, depth
 * sets the speed) and turns slowly. Without support, or with reduced motion,
 * the particles simply stay where they are.
 */

type Glyph =
  | 'ibeam'
  | 'channel'
  | 'angle'
  | 'bolt'
  | 'rebar'
  | 'target'
  | 'bubble'
  | 'datum'
  | 'cross'
  | 'shard'
  | 'plate'
  | 'dim';

const GLYPHS: Glyph[] = [
  'ibeam',
  'bolt',
  'shard',
  'target',
  'channel',
  'rebar',
  'cross',
  'bubble',
  'angle',
  'datum',
  'plate',
  'dim',
];

/** Small deterministic PRNG (mulberry32), seeded from a string. */
function rng(seed: string) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LINE = 'rgb(190 222 255 / 0.55)';
const DIM = 'rgb(190 222 255 / 0.32)';

function Shape({ g, uid }: { g: Glyph; uid: string }) {
  const chrome = `url(#${uid}-chrome)`;
  const glass = `url(#${uid}-glass)`;
  switch (g) {
    case 'ibeam': // wide-flange section
      return (
        <path
          d="M4 6h32v5H23v18h13v5H4v-5h13V11H4z"
          fill={chrome}
          stroke={LINE}
          strokeWidth="0.6"
        />
      );
    case 'channel':
      return <path d="M10 5h20v5H16v20h14v5H10z" fill={chrome} stroke={LINE} strokeWidth="0.6" />;
    case 'angle':
      return <path d="M10 5h5v25h20v5H10z" fill={chrome} stroke={LINE} strokeWidth="0.6" />;
    case 'bolt': // hex nut on a washer
      return (
        <>
          <circle cx="20" cy="20" r="15" fill="none" stroke={DIM} strokeWidth="1" />
          <path
            d="M20 7.5 30.8 13.75v12.5L20 32.5 9.2 26.25v-12.5z"
            fill={chrome}
            stroke={LINE}
            strokeWidth="0.6"
          />
          <circle
            cx="20"
            cy="20"
            r="5.5"
            fill="rgb(15 27 45 / 0.85)"
            stroke={LINE}
            strokeWidth="0.8"
          />
        </>
      );
    case 'rebar': // ribbed bar
      return (
        <>
          <rect x="4" y="17" width="32" height="6" rx="3" fill={chrome} />
          {[8, 13, 18, 23, 28, 33].map((x) => (
            <path key={x} d={`M${x} 16l-2.5 8`} stroke={LINE} strokeWidth="1" />
          ))}
        </>
      );
    case 'target': // survey target
      return (
        <>
          <circle cx="20" cy="20" r="14" fill="none" stroke={LINE} strokeWidth="1" />
          <path
            d="M20 6a14 14 0 0 1 14 14H20zM20 34A14 14 0 0 1 6 20h14z"
            fill="rgb(233 162 59 / 0.75)"
          />
          <path d="M20 0v40M0 20h40" stroke={DIM} strokeWidth="0.6" />
        </>
      );
    case 'bubble': // structural grid bubble
      return (
        <>
          <circle cx="20" cy="14" r="10" fill="rgb(15 27 45 / 0.6)" stroke={LINE} strokeWidth="1" />
          <path d="M20 24v16" stroke={DIM} strokeWidth="1" strokeDasharray="3 2" />
          <path d="M16 18l4-8 4 8M17.5 15h5" stroke={LINE} strokeWidth="1.2" fill="none" />
        </>
      );
    case 'datum': // level datum
      return (
        <>
          <path d="M12 14h16l-8 10z" fill="none" stroke={LINE} strokeWidth="1.2" />
          <path d="M12 14l8 10V14z" fill="rgb(190 222 255 / 0.45)" />
          <path d="M2 24h36" stroke={DIM} strokeWidth="1" />
        </>
      );
    case 'cross':
      return <path d="M20 8v24M8 20h24" stroke={LINE} strokeWidth="1.2" />;
    case 'shard': // a piece of glass
      return (
        <path
          d="M8 30 18 6l16 10-6 18z"
          fill={glass}
          stroke="rgb(220 240 255 / 0.7)"
          strokeWidth="0.8"
        />
      );
    case 'plate': // gusset plate with bolt holes
      return (
        <>
          <path d="M6 34V8l28 26z" fill={chrome} stroke={LINE} strokeWidth="0.6" />
          {[
            [11, 28],
            [11, 19],
            [19, 28],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="1.8" fill="rgb(15 27 45 / 0.9)" />
          ))}
        </>
      );
    case 'dim': // dimension line
      return (
        <>
          <path d="M2 20h36M2 14v12M38 14v12" stroke={LINE} strokeWidth="1" />
          <path d="M2 20l5-2.5v5zM38 20l-5-2.5v5z" fill={LINE} />
        </>
      );
  }
}

export function ConstructionField({
  seed,
  count = 14,
  className = '',
}: {
  seed: string;
  count?: number;
  className?: string;
}) {
  const rand = rng(seed);
  const uid = `cf-${seed.replace(/[^a-z0-9]/gi, '')}`;
  const items = Array.from({ length: count }, (_, i) => {
    const depth = 1 + Math.floor(rand() * 3); // 1 far … 3 near
    // Keep text readable: near (bright) particles stay at the outer edges,
    // farther ones may sit in the outer thirds.
    const side = rand() < 0.5;
    const band = depth === 3 ? 12 : 30;
    const x = side ? 1 + rand() * band : 99 - band + rand() * band;
    return {
      g: GLYPHS[Math.floor(rand() * GLYPHS.length)]!,
      x,
      y: 4 + rand() * 90,
      size: 18 + depth * 10 + rand() * 10,
      rot: Math.round(rand() * 360),
      spin: Math.round((rand() - 0.5) * 120),
      depth,
      delay: -Math.round(rand() * 20),
      key: i,
    };
  });

  return (
    <div aria-hidden="true" className={`cf ${className}`}>
      <svg width="0" height="0" className="absolute">
        <defs>
          <linearGradient id={`${uid}-chrome`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#F4F8FC" />
            <stop offset="0.45" stopColor="#8FA3BB" />
            <stop offset="0.55" stopColor="#4B5A70" />
            <stop offset="1" stopColor="#C9D6E4" />
          </linearGradient>
          <linearGradient id={`${uid}-glass`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#BFE3FF" stopOpacity="0.55" />
            <stop offset="1" stopColor="#3D8BCF" stopOpacity="0.2" />
          </linearGradient>
        </defs>
      </svg>
      {items.map((it) => (
        <svg
          key={it.key}
          viewBox="0 0 40 40"
          className="cf__p"
          data-depth={it.depth}
          style={
            {
              left: `${it.x.toFixed(1)}%`,
              top: `${it.y.toFixed(1)}%`,
              width: it.size,
              height: it.size,
              '--rot': `${it.rot}deg`,
              '--spin': `${it.spin}deg`,
              '--delay': `${it.delay}s`,
            } as CSSProperties
          }
        >
          <Shape g={it.g} uid={uid} />
        </svg>
      ))}
    </div>
  );
}

/**
 * A survey dial for page headers: a total-station style reticle with a
 * degree ring, dimension arcs and a datum, turning slowly as the page
 * scrolls (CSS scroll-driven animation; static without it).
 */
export function SurveyDial({ className = '' }: { className?: string }) {
  const ticks = Array.from({ length: 72 }, (_, i) => {
    const a = (i / 72) * Math.PI * 2;
    const long = i % 6 === 0;
    const r0 = long ? 168 : 176;
    return `M${(200 + Math.cos(a) * r0).toFixed(1)} ${(200 + Math.sin(a) * r0).toFixed(1)}L${(
      200 +
      Math.cos(a) * 184
    ).toFixed(1)} ${(200 + Math.sin(a) * 184).toFixed(1)}`;
  }).join('');
  return (
    <div aria-hidden="true" className={`survey-dial ${className}`}>
      <svg viewBox="0 0 400 400" className="survey-dial__ring">
        <defs>
          <radialGradient id="sd-glow">
            <stop offset="0" stopColor="#6FB7FF" stopOpacity="0.22" />
            <stop offset="1" stopColor="#6FB7FF" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="200" cy="200" r="190" fill="url(#sd-glow)" />
        <circle cx="200" cy="200" r="184" fill="none" stroke="rgb(190 222 255 / 0.3)" />
        <path d={ticks} stroke="rgb(190 222 255 / 0.45)" strokeWidth="1.2" />
        <circle
          cx="200"
          cy="200"
          r="140"
          fill="none"
          stroke="rgb(190 222 255 / 0.18)"
          strokeDasharray="2 6"
        />
        <path
          d="M200 60a140 140 0 0 1 121 70"
          fill="none"
          stroke="#E9A23B"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path d="M200 52v16M313 120l14-8" stroke="#E9A23B" strokeWidth="1.5" />
        <circle cx="200" cy="200" r="96" fill="none" stroke="rgb(190 222 255 / 0.28)" />
      </svg>
      <svg viewBox="0 0 400 400" className="survey-dial__reticle">
        <path d="M200 120v160M120 200h160" stroke="rgb(190 222 255 / 0.5)" strokeWidth="1" />
        <circle cx="200" cy="200" r="22" fill="none" stroke="rgb(190 222 255 / 0.6)" />
        <circle cx="200" cy="200" r="3" fill="#E9A23B" />
        <path d="M262 262h70M262 262l-10 10" stroke="rgb(190 222 255 / 0.4)" />
        <text x="270" y="256" fill="rgb(190 222 255 / 0.65)" fontSize="11" fontFamily="monospace">
          ±0.000
        </text>
      </svg>
    </div>
  );
}
