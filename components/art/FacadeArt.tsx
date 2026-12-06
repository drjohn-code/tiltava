import type { CSSProperties } from 'react';
import { iso } from '@/components/iso/iso-kit';
import { InView } from './InView';

/**
 * Handover, 100 % (§7.9): the finished building. When it comes into view its
 * windows light up floor by floor and the amber block lands on the roof.
 * Decorative.
 */
const S = 16;
const { box, poly } = iso(S);
const W = 7;
const D = 3;
const FLOORS = 4;
const FH = 1.4;
const H = FLOORS * FH;

export function FacadeArt() {
  const body = box([0, 0, 0], [W, D, H]);
  const parapet = box([-0.08, -0.08, H], [W + 0.16, D + 0.16, 0.16]);
  const windows: { d: string; i: number }[] = [];
  let i = 0;
  for (let f = 0; f < FLOORS; f++) {
    const z0 = f * FH + 0.35;
    const z1 = z0 + 0.75;
    for (let c = 0; c < 4; c++) {
      const x0 = 0.45 + c * 1.6;
      windows.push({
        d: poly([
          [x0, D, z0],
          [x0 + 1.05, D, z0],
          [x0 + 1.05, D, z1],
          [x0, D, z1],
        ]),
        i: i++,
      });
    }
    for (let c = 0; c < 2; c++) {
      const y0 = 0.4 + c * 1.2;
      windows.push({
        d: poly([
          [W, y0, z0],
          [W, y0 + 0.85, z0],
          [W, y0 + 0.85, z1],
          [W, y0, z1],
        ]),
        i: i++,
      });
    }
  }
  const block = box([W - 1.3, 0.5, H + 0.16], [1, 1, 1]);
  const ground = poly([
    [-1, -1, 0],
    [W + 1.2, -1, 0],
    [W + 1.2, D + 1.2, 0],
    [-1, D + 1.2, 0],
  ]);

  return (
    <InView className="facade-art" threshold={0.4}>
      <svg
        viewBox="-60 -125 200 200"
        className="h-auto w-full"
        aria-hidden="true"
        focusable="false"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d={ground} fill="none" stroke="#C9D2DE" strokeOpacity="0.3" strokeDasharray="3 4" />
        <path d={body.left} fill="#D9D2C4" />
        <path d={body.right} fill="#B4AC9D" />
        <path d={body.top} fill="#F5F2EC" />
        <path d={parapet.left} fill="#C9C2B4" />
        <path d={parapet.right} fill="#9E978A" />
        <path d={parapet.top} fill="#FFFFFF" />
        {windows.map((w) => (
          <path
            key={w.i}
            d={w.d}
            className="facade-window"
            style={{ '--i': w.i } as CSSProperties}
          />
        ))}
        <g className="facade-block">
          <path d={block.left} fill="#E9A23B" />
          <path d={block.right} fill="#C9852A" />
          <path d={block.top} fill="#F5C26B" />
        </g>
      </svg>
    </InView>
  );
}
