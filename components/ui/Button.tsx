import Link from 'next/link';
import type { ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost';
type Tone = 'light' | 'dark';

const base =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-tag px-5 py-2.5 font-semibold leading-tight transition-[background-color,color,border-color,transform] duration-150 active:translate-y-px';

const variants: Record<Variant, Record<Tone, string>> = {
  // Amber background, steel text (§6.1).
  primary: {
    light: 'bg-amber text-steel hover:bg-amber-hi',
    dark: 'bg-amber text-steel hover:bg-amber-hi',
  },
  secondary: {
    light: 'border-2 border-steel text-steel hover:bg-steel hover:text-lime',
    dark: 'border-2 border-lime text-lime hover:bg-lime hover:text-steel',
  },
  ghost: {
    light:
      'text-steel underline decoration-amber decoration-2 underline-offset-4 hover:decoration-steel',
    dark: 'text-lime underline decoration-amber decoration-2 underline-offset-4 hover:decoration-lime',
  },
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
  const cls = `${base} ${variants[variant][tone]} ${className}`;
  if (href.startsWith('#')) {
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
