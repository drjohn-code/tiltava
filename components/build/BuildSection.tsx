import type { ReactNode } from 'react';
import type { Locale } from '@/lib/locales';
import type { Density } from '@/lib/motion/scaffold';
import { stagePercent, type StageId } from '@/lib/motion/stages';
import { ConstructionField } from '@/components/art/ConstructionField';
import { DimensionLine } from './DimensionLine';
import { stageLabelText } from './StageLabel';

export type BuildMode = 'once' | 'scrub';
export type BuildTone = 'light' | 'dark';

/**
 * The scaffold reveal used by every major section (BUILD-PROMPT §7.5).
 *
 * Server-rendered and complete without JavaScript: the content, the corner
 * brackets and the dimension line with its stage label are all in the HTML.
 * The motion runtime (components/build/MotionRuntime) adds the procedural
 * scaffold and the set-out → scaffold up → hoist → strike sequence when the
 * section reaches 80 % of the viewport.
 *
 * Wrap the blocks that should rise into place in <Hoist>.
 */
export async function BuildSection({
  id,
  locale,
  stage,
  percent,
  mode = 'once',
  tone = 'light',
  density = 'normal',
  hoist = true,
  strike = true,
  pin = 3,
  steps,
  label,
  labelledBy,
  className = '',
  innerClassName = '',
  children,
}: {
  id: string;
  locale: Locale;
  stage: StageId;
  /** Defaults to the stage's percentage (§7.2). */
  percent?: number;
  /** "once" plays when the section enters; "scrub" pins it and ties the strike to scroll. */
  mode?: BuildMode;
  tone?: BuildTone;
  /** Number of scaffold bays and lifts. */
  density?: Density;
  /** Hide <Hoist> blocks until they're hoisted. `false`: content never hides; only the scaffold animates. */
  hoist?: boolean;
  /** Strike the scaffold at the end. `false`: it stays up (the 404 page). */
  strike?: boolean;
  /** Scrub mode: pinned length in viewport heights (desktop only). */
  pin?: number;
  /** Scrub mode: number of storytelling steps marked with data-build-step. */
  steps?: number;
  /** Text on the dimension line. Defaults to the stage label; `false` hides the line. */
  label?: ReactNode | false;
  labelledBy?: string;
  className?: string;
  innerClassName?: string;
  children: ReactNode;
}) {
  const p = percent ?? stagePercent(stage);
  const dimLabel = label === undefined ? await stageLabelText(locale, stage, p) : label;
  // Both tones are dark glass now; the tone sets the section's light (globals.css).
  const toneClass = 'text-lime';

  return (
    <section
      // The boot script may set data-build-state before hydration.
      suppressHydrationWarning
      id={id}
      aria-labelledby={labelledBy}
      className={`build-section relative isolate ${toneClass} ${className}`}
      data-build={mode}
      data-stage={stage}
      data-percent={p}
      data-tone={tone}
      data-density={density}
      {...(hoist ? { 'data-hoist-content': '' } : {})}
      {...(strike ? { 'data-strike': '' } : {})}
      {...(mode === 'scrub' ? { 'data-pin': pin } : {})}
      {...(mode === 'scrub' && steps ? { 'data-steps': steps } : {})}
    >
      <div aria-hidden="true" className="build-grid absolute inset-0 -z-10 blueprint-grid-dark" />
      <ConstructionField seed={id} />
      <div aria-hidden="true" className="build-scaffold-layer" data-build-layer="" />
      <span aria-hidden="true" className="build-brackets" />
      <div className={`relative z-10 container-site py-16 sm:py-20 lg:py-28 ${innerClassName}`}>
        {dimLabel !== false && (
          <DimensionLine label={dimLabel} className="col-span-full mb-8 lg:mb-12" />
        )}
        {children}
      </div>
    </section>
  );
}
