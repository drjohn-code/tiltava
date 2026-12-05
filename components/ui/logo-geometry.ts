/**
 * Geometry of the Tiltava symbol (concept A, "Building Block T"), taken from
 * brand/tiltava-symbol-on-{light,dark}.svg. Five isometric unit blocks: three
 * form the bar, two the stem; the front-right bar block is amber. Faces are
 * listed in painter's order (back to front).
 */
export type Face = 'top' | 'left' | 'right';

export interface LogoFace {
  d: string;
  face: Face;
  amber: boolean;
}

export const LOGO_VIEWBOX = '-28 -92 107.9 139';

export const LOGO_FACES: readonly LogoFace[] = [
  // Bar, back-left block
  { d: 'M0 -90L25.98 -75L0 -60L-25.98 -75Z', face: 'top', amber: false },
  { d: 'M-25.98 -75L0 -60L0 -30L-25.98 -45Z', face: 'left', amber: false },
  { d: 'M25.98 -75L0 -60L0 -30L25.98 -45Z', face: 'right', amber: false },
  // Stem, bottom block
  { d: 'M25.98 -15L51.96 0L25.98 15L0 0Z', face: 'top', amber: false },
  { d: 'M0 0L25.98 15L25.98 45L0 30Z', face: 'left', amber: false },
  { d: 'M51.96 0L25.98 15L25.98 45L51.96 30Z', face: 'right', amber: false },
  // Stem, middle block
  { d: 'M25.98 -45L51.96 -30L25.98 -15L0 -30Z', face: 'top', amber: false },
  { d: 'M0 -30L25.98 -15L25.98 15L0 0Z', face: 'left', amber: false },
  { d: 'M51.96 -30L25.98 -15L25.98 15L51.96 0Z', face: 'right', amber: false },
  // Bar, middle block
  { d: 'M25.98 -75L51.96 -60L25.98 -45L0 -60Z', face: 'top', amber: false },
  { d: 'M0 -60L25.98 -45L25.98 -15L0 -30Z', face: 'left', amber: false },
  { d: 'M51.96 -60L25.98 -45L25.98 -15L51.96 -30Z', face: 'right', amber: false },
  // Bar, front-right block: the amber block being set in place
  { d: 'M51.96 -60L77.94 -45L51.96 -30L25.98 -45Z', face: 'top', amber: true },
  { d: 'M25.98 -45L51.96 -30L51.96 0L25.98 -15Z', face: 'left', amber: true },
  { d: 'M77.94 -45L51.96 -30L51.96 0L77.94 -15Z', face: 'right', amber: true },
];

export type LogoVariant = 'light' | 'dark';

/** Face colours. `light` = for light backgrounds (steel blocks); `dark` = for dark backgrounds. */
export const LOGO_FILLS: Record<LogoVariant | 'amber', Record<Face, string>> = {
  light: { top: '#3A4E6B', left: '#1B2A40', right: '#0F1B2D' },
  dark: { top: '#F5F2EC', left: '#C9C2B4', right: '#9E978A' },
  amber: { top: '#F5C26B', left: '#E9A23B', right: '#C9852A' },
};

export function faceFill(variant: LogoVariant, face: LogoFace): string {
  return (face.amber ? LOGO_FILLS.amber : LOGO_FILLS[variant])[face.face];
}
