/**
 * Isometric drawing helpers shared by the section illustrations
 * (components/art). Model units are projected at `scale` px per unit:
 * x runs down-right, y down-left, z up.
 */
export type P3 = readonly [number, number, number];

const COS30 = Math.cos(Math.PI / 6);

export function iso(scale: number) {
  const xy = ([x, y, z]: P3): [number, number] => [
    (x - y) * COS30 * scale,
    (x + y) * 0.5 * scale - z * scale,
  ];
  const pt = (p: P3) => {
    const [a, b] = xy(p);
    return `${a.toFixed(1)} ${b.toFixed(1)}`;
  };
  const poly = (points: readonly P3[]) => `M${points.map(pt).join('L')}Z`;
  const line = (a: P3, b: P3) => `M${pt(a)}L${pt(b)}`;

  /** The three visible faces of a box at (x, y, z) with size (w, d, h). */
  function box([x, y, z]: P3, [w, d, h]: P3) {
    return {
      top: poly([
        [x, y, z + h],
        [x + w, y, z + h],
        [x + w, y + d, z + h],
        [x, y + d, z + h],
      ]),
      /** The face at y + d (front left). */
      left: poly([
        [x, y + d, z],
        [x + w, y + d, z],
        [x + w, y + d, z + h],
        [x, y + d, z + h],
      ]),
      /** The face at x + w (front right). */
      right: poly([
        [x + w, y, z],
        [x + w, y + d, z],
        [x + w, y + d, z + h],
        [x + w, y, z + h],
      ]),
    };
  }

  return { xy, pt, poly, line, box };
}

/** Small deterministic PRNG, so illustrations render the same on server and client. */
export function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
