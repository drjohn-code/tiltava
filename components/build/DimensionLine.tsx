import type { ReactNode } from 'react';

/**
 * A blueprint dimension line with arrowheads and a mono label (§6.3):
 * `|← LABEL ———————————————→|`. Decorative. Inside a <BuildSection> the motion
 * engine draws the line outwards from the label and types the label in.
 */
export function DimensionLine({ label, className = '' }: { label: ReactNode; className?: string }) {
  return (
    <div aria-hidden="true" className={`build-dim ${className}`} data-build-dim="">
      <span className="build-dim__line build-dim__line--start">
        <Arrow direction="start" />
      </span>
      <span className="build-dim__label mono-label" data-build-label="">
        {label}
      </span>
      <span className="build-dim__line build-dim__line--end">
        <Arrow direction="end" />
      </span>
    </div>
  );
}

function Arrow({ direction }: { direction: 'start' | 'end' }) {
  // A filled arrowhead plus the extension tick at the end of the line.
  const d = direction === 'start' ? 'M0 0v12M1 6l8-3.5v7z' : 'M10 0v12M9 6l-8-3.5v7z';
  return (
    <svg
      className={`build-dim__arrow build-dim__arrow--${direction}`}
      width="10"
      height="12"
      viewBox="0 0 10 12"
      focusable="false"
    >
      <path d={d} />
    </svg>
  );
}
