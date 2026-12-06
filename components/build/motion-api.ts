/**
 * Contract between the motion runtime (always loaded on pages with build
 * sections, a few KB) and the motion engine (GSAP, loaded on demand).
 *
 * Section state lives in `data-build-state` on the <section>:
 *  - (none)    not started. Under `js-motion`, CSS keeps <Hoist> blocks hidden.
 *  - `queued`  waiting for the engine chunk (at most ENGINE_WAIT_MS).
 *  - `playing` the engine owns the inline styles.
 *  - `done`    final state; nothing is hidden.
 */
export type BuildState = 'queued' | 'playing' | 'done';

export interface MotionEngineApi {
  /** Plays the set-out → scaffold → hoist (→ strike) sequence. */
  play(section: HTMLElement): void;
  /** Jumps a playing section to its final state. */
  finish(section: HTMLElement): void;
  /** Scrub sections: creates the pin early, before the reader gets there. */
  prepare(section: HTMLElement): void;
}

/** A section that waits longer than this for the engine is revealed without animation. */
export const ENGINE_WAIT_MS = 300;

/** Phase C (hoist) starts this far into the sequence, so text shows within 700 ms (§7.5). */
export const HOIST_AT = 0.55;

export function getState(section: HTMLElement): BuildState | undefined {
  return section.dataset.buildState as BuildState | undefined;
}

export function setState(section: HTMLElement, state: BuildState) {
  section.dataset.buildState = state;
}
