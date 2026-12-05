import { LOGO_FACES, LOGO_VIEWBOX, faceFill, type LogoVariant } from './logo-geometry';

export function LogoSymbol({
  variant = 'light',
  className,
  decorative = true,
}: {
  variant?: LogoVariant;
  className?: string;
  /** Decorative symbols are hidden from assistive tech (the wordmark names the brand). */
  decorative?: boolean;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={LOGO_VIEWBOX}
      className={className}
      {...(decorative
        ? { 'aria-hidden': true, focusable: false }
        : { role: 'img', 'aria-label': 'Tiltava' })}
    >
      {LOGO_FACES.map((f, i) => (
        <path key={i} d={f.d} fill={faceFill(variant, f)} />
      ))}
    </svg>
  );
}

interface LogoProps {
  /** `light` for light backgrounds (steel blocks), `dark` for dark backgrounds. */
  variant?: LogoVariant;
  layout?: 'horizontal' | 'stacked' | 'symbol';
  className?: string;
  /** Size classes for the symbol, e.g. `h-9`. */
  symbolClassName?: string;
}

/**
 * Tiltava logo: the Building Block T symbol plus the live TILTAVA wordmark
 * (Archivo, 125 % width, weight 600, letter-spacing 0.22em; BUILD-PROMPT §6.4).
 * The wordmark is "Tiltava" in the DOM and uppercased in CSS, so screen
 * readers say the name instead of spelling out capitals.
 */
export function Logo({
  variant = 'light',
  layout = 'horizontal',
  className = '',
  symbolClassName,
}: LogoProps) {
  const textColor = variant === 'light' ? 'text-steel' : 'text-lime';

  if (layout === 'symbol') {
    return (
      <LogoSymbol
        variant={variant}
        decorative={false}
        className={symbolClassName ?? className}
      />
    );
  }

  if (layout === 'stacked') {
    return (
      <span className={`inline-flex flex-col items-center gap-3 ${textColor} ${className}`}>
        <LogoSymbol variant={variant} className={`w-auto ${symbolClassName ?? 'h-14'}`} />
        <span className="wordmark text-xl leading-none">Tiltava</span>
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2.5 ${textColor} ${className}`}>
      <LogoSymbol variant={variant} className={`w-auto shrink-0 ${symbolClassName ?? 'h-9'}`} />
      <span className="wordmark text-[1.05rem] leading-none">Tiltava</span>
    </span>
  );
}
