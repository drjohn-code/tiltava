import { SiteLink as Link } from '@/components/ui/SiteLink';
import type { ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost';
type Tone = 'light' | 'dark';

const base =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 py-2.5 font-semibold leading-tight transition-[background,color,border-color,box-shadow,transform] duration-150 active:translate-y-px';

// The whole site sits on one dark, glassy surface, so both tones look the
// same; `tone` stays in the API for the call sites that set it.
const variants: Record<Variant, string> = {
  // Liquid amber, steel text (§6.1).
  primary: 'glass-amber text-steel',
  // Clear glass pill.
  secondary: 'glass-chip text-lime',
  ghost:
    'text-lime underline decoration-amber decoration-2 underline-offset-4 hover:decoration-lime',
};

export function Button({
  href,
  children,
  variant = 'primary',
  tone = 'light',
  className = '',
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  tone?: Tone;
  className?: string;
}) {
  // Primary and secondary buttons get the measuring-tape hover (§7.10);
  // the ghost variant is already underlined.
  void tone;
  const tape = variant === 'ghost' ? '' : 'btn-tape [--tape:var(--c-amber)]';
  const cls = `${base} ${tape} ${variants[variant]} ${className}`;
  // In-page anchors and query changes are plain links (a query change must
  // reload the page so the motion boot script runs again).
  if (href.startsWith('#') || href.startsWith('?')) {
    return (
      <a href={href} className={cls}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}
