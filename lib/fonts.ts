import { Archivo, Inter, JetBrains_Mono } from 'next/font/google';

// All three families cover Lithuanian (ą č ę ė į š ų ū ž) via latin-ext (§6.2).

/** Display and wordmark. Variable, with the width axis for 112 % / 125 % stretch. */
export const archivo = Archivo({
  subsets: ['latin', 'latin-ext'],
  axes: ['wdth'],
  display: 'swap',
  variable: '--font-archivo',
});

/** Body text (400/500/600 from the variable font). */
export const inter = Inter({
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  variable: '--font-inter',
});

/** Technical labels. Not preloaded: it never renders the LCP element. */
export const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'latin-ext'],
  weight: ['500'],
  display: 'swap',
  variable: '--font-jetbrains',
  preload: false,
});

export const fontVariables = `${archivo.variable} ${inter.variable} ${jetbrainsMono.variable}`;
