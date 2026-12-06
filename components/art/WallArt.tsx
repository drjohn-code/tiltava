import type { CSSProperties, ReactNode } from 'react';
import { iso } from '@/components/iso/iso-kit';
import { InView } from './InView';

/**
 * Exploded wall section (§7.7, SVG version of WallAssembly). The layers are
 * drawn inside to outside, as a wall with its control layers and insulation
 * outside the structure: interior finish, structure, air and vapour
 * control, insulation, cladding. `index` matches the numbered list
 * (LayerStack); hovering a list item highlights its layer (globals.css).
 *
 * The wall starts assembled and separates into its layers when it comes
 * into view. Without JavaScript or with reduced motion it is shown exploded.
 */
const S = 15;
const { box, line } = iso(S);
const DEPTH = 5;
const HEIGHT = 5.5;
const GAP = 1.25;
const COS30 = Math.cos(Math.PI / 6);

interface LayerSpec {
  /** Position in the numbered list (0 = Structure … 4 = Interior finish). */
  index: number;
  thickness: number;
  render: (x: number) => ReactNode;
}

function slab(x: number, t: number, colors: [string, string, string]) {
  const f = box([x, 0, 0], [t, DEPTH, HEIGHT]);
  return (
    <>
      <path d={f.right} fill={colors[2]} />
      <path d={f.left} fill={colors[1]} />
      <path d={f.top} fill={colors[0]} />
    </>
  );
}

const LAYERS: LayerSpec[] = [
  {
    index: 4, // interior finish: gypsum board
    thickness: 0.18,
    render: (x) => slab(x, 0.18, ['#FFFFFF', '#F5F2EC', '#E7E1D5']),
  },
  {
    index: 0, // structure: studs with top and bottom plates
    thickness: 0.6,
    render: (x) => {
      const studs = [0, 1.15, 2.3, 3.45, 4.6].map((y) =>
        box([x, y, 0.2], [0.6, 0.4, HEIGHT - 0.4]),
      );
      const bottom = box([x, 0, 0], [0.6, DEPTH, 0.2]);
      const top = box([x, 0, HEIGHT - 0.2], [0.6, DEPTH, 0.2]);
      return (
        <>
          {[bottom, ...studs, top].map((f, i) => (
            <g key={i}>
              <path d={f.right} fill="#9E978A" />
              <path d={f.left} fill="#C9C2B4" />
              <path d={f.top} fill="#E7E1D5" />
            </g>
          ))}
        </>
      );
    },
  },
  {
    index: 2, // air and vapour control membrane, taped
    thickness: 0.06,
    render: (x) => (
      <>
        {slab(x, 0.06, ['#F5C26B', '#E9A23B', '#C9852A'])}
        {[1.8, 3.6].map((z) => (
          <path
            key={z}
            d={line([x + 0.06, 0, z], [x + 0.06, DEPTH, z])}
            stroke="#F5C26B"
            strokeWidth="2"
          />
        ))}
      </>
    ),
  },
  {
    index: 1, // insulation boards
    thickness: 1.0,
    render: (x) => (
      <>
        {slab(x, 1.0, ['#F5F2EC', '#E7E1D5', '#C9C2B4'])}
        {[0.9, 1.8, 2.7, 3.6, 4.5].map((z) => (
          <path
            key={z}
            d={line([x + 1.0, 0, z], [x + 1.0, DEPTH, z])}
            stroke="#A9B4C4"
            strokeWidth="0.8"
          />
        ))}
      </>
    ),
  },
  {
    index: 3, // cladding: vertical boards on a ventilated cavity
    thickness: 0.22,
    render: (x) => (
      <>
        {slab(x, 0.22, ['#4A5E7C', '#3A4E6B', '#1B2A40'])}
        {[0.6, 1.2, 1.8, 2.4, 3.0, 3.6, 4.2].map((y) => (
          <path
            key={y}
            d={line([x + 0.22, y, 0], [x + 0.22, y, HEIGHT])}
            stroke="#0F1B2D"
            strokeOpacity="0.5"
            strokeWidth="0.8"
          />
        ))}
      </>
    ),
  },
];

/** Where each layer starts in the assembled wall. */
const OFFSETS = LAYERS.map((_, i) => LAYERS.slice(0, i).reduce((sum, l) => sum + l.thickness, 0));

export function WallArt() {
  const placed = LAYERS.map((layer, order) => {
    const at = OFFSETS[order]!;
    // Exploded: each layer moves out along the wall's x axis.
    const shift = order * GAP * S;
    const style = {
      '--dx': `${(shift * COS30).toFixed(1)}px`,
      '--dy': `${(shift * 0.5).toFixed(1)}px`,
      '--o': order,
    } as CSSProperties;
    const label = iso(S).xy([at + layer.thickness / 2, 0, HEIGHT + 0.9]);
    return { layer, at, style, label };
  });

  return (
    <InView className="wall-art" threshold={0.4}>
      <svg
        viewBox="-90 -100 260 200"
        className="h-auto w-full"
        aria-hidden="true"
        focusable="false"
        xmlns="http://www.w3.org/2000/svg"
      >
        {placed.map(({ layer, at, style, label }) => (
          <g key={layer.index} className="wall-layer" data-layer={layer.index} style={style}>
            {layer.render(at)}
            <g className="wall-label">
              <circle cx={label[0]} cy={label[1]} r="7" fill="#0F1B2D" />
              <text x={label[0]} y={label[1] + 3} textAnchor="middle" className="wall-label__text">
                {String(layer.index + 1).padStart(2, '0')}
              </text>
            </g>
          </g>
        ))}
      </svg>
    </InView>
  );
}
