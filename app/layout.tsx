import type { ReactNode } from 'react';

// The real root layout is app/[locale]/layout.tsx (it sets <html lang>).
// This pass-through exists so app/not-found.tsx can handle paths outside /lt and /en.
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
