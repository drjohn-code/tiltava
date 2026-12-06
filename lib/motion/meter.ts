/**
 * Build Meter progress (BUILD-PROMPT §7.3): page scroll mapped so that each
 * stage tick lines up with the top of its section. Pure, so it's unit-tested.
 */

/** A stage section's position on the page. */
export interface MeterAnchor {
  percent: number;
  /** Top of the section in document coordinates (px). */
  top: number;
}

export interface MeterReading {
  /** 0–100. */
  percent: number;
  /** Index of the current stage in the anchors list (-1 before the first). */
  active: number;
}

/** A section counts as reached when its top passes this fraction of the viewport. */
export const METER_REFERENCE = 0.4;

/** Number of stacked blocks in the desktop gauge (one per 5 %). */
export const METER_BLOCKS = 20;

/**
 * Maps a scroll position to the meter reading. Between two sections the
 * percentage moves linearly; when the page can't scroll far enough for the
 * last sections to reach the reference line, they're reached at the bottom.
 */
export function readMeter(
  scrollY: number,
  viewportHeight: number,
  maxScroll: number,
  anchors: readonly MeterAnchor[],
): MeterReading {
  if (anchors.length === 0) return { percent: 0, active: -1 };
  const ref = viewportHeight * METER_REFERENCE;
  const y = Math.min(Math.max(scrollY, 0), Math.max(maxScroll, 0));

  // Scroll position at which each anchor is reached, made non-decreasing.
  const stops: { at: number; percent: number }[] = [];
  let previous = 0;
  for (const a of anchors) {
    const at = Math.max(previous, Math.min(Math.max(a.top - ref, 0), Math.max(maxScroll, 0)));
    stops.push({ at, percent: a.percent });
    previous = at;
  }

  // At (or within a pixel of) the bottom, the last stage is reached.
  const atBottom = maxScroll > 0 && y >= maxScroll - 1;
  let active = -1;
  for (let i = 0; i < stops.length; i++) {
    if (stops[i]!.at <= y || (atBottom && stops[i]!.at >= maxScroll - 1)) active = i;
  }

  if (active === -1) {
    const first = stops[0]!;
    const percent = first.at > 0 ? first.percent * (y / first.at) : first.percent;
    return { percent, active };
  }
  const from = stops[active]!;
  const to = stops[active + 1];
  if (!to || to.at <= from.at) return { percent: from.percent, active };
  const t = (y - from.at) / (to.at - from.at);
  return { percent: from.percent + (to.percent - from.percent) * t, active };
}

/** Blocks filled for a percentage; the topmost filled block is the amber "active" one. */
export function filledBlocks(percent: number, blocks = METER_BLOCKS): number {
  if (percent <= 0) return 0;
  return Math.min(blocks, Math.max(1, Math.ceil((percent / 100) * blocks)));
}
