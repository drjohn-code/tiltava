import { ImageResponse } from 'next/og';
import { LOGO_FACES, LOGO_VIEWBOX, faceFill } from '@/components/ui/logo-geometry';

/**
 * Branded Open Graph images (§9): Steel background, blueprint grid, page title,
 * stage label and the T-block symbol. Built at build time.
 *
 * Satori (next/og) can't read variable fonts, so static instances of Archivo
 * (width 112 for titles, 125 for the wordmark) and JetBrains Mono are fetched
 * from Google Fonts, subset to the exact characters drawn.
 */
const fontCache = new Map<string, Promise<ArrayBuffer>>();

async function loadGoogleFont(spec: string, text: string): Promise<ArrayBuffer> {
  const key = `${spec}|${text}`;
  let p = fontCache.get(key);
  if (!p) {
    p = (async () => {
      const url = `https://fonts.googleapis.com/css2?family=${spec}&text=${encodeURIComponent(text)}`;
      const css = await (await fetch(url)).text();
      const src = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
      if (!src) throw new Error(`Could not load font ${spec}`);
      const res = await fetch(src);
      if (!res.ok) throw new Error(`Font download failed: ${spec}`);
      return res.arrayBuffer();
    })();
    fontCache.set(key, p);
  }
  return p;
}

function symbolDataUri(): string {
  const paths = LOGO_FACES.map((f) => `<path d="${f.d}" fill="${faceFill('dark', f)}"/>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${LOGO_VIEWBOX}">${paths}</svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

export async function renderOgImage({ title, label }: { title: string; label: string }) {
  const wordmark = 'TILTAVA';
  const [display, wide, mono] = await Promise.all([
    loadGoogleFont('Archivo:wdth,wght@112,600', title),
    loadGoogleFont('Archivo:wdth,wght@125,600', wordmark),
    loadGoogleFont('JetBrains+Mono:wght@500', label.toUpperCase()),
  ]);
  const titleSize = title.length > 48 ? 60 : 72;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          backgroundColor: '#0F1B2D',
          backgroundImage:
            'linear-gradient(to right, rgba(201,210,222,0.09) 1px, transparent 1px), linear-gradient(to bottom, rgba(201,210,222,0.09) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
          padding: '64px 72px',
          color: '#F5F2EC',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 780 }}>
          <div
            style={{
              display: 'flex',
              fontFamily: 'Mono',
              fontSize: 24,
              letterSpacing: '0.08em',
              color: '#E9A23B',
              textTransform: 'uppercase',
            }}
          >
            {label}
          </div>
          <div style={{ display: 'flex', fontFamily: 'Display', fontSize: titleSize, lineHeight: 1.08 }}>
            {title}
          </div>
          <div style={{ display: 'flex', fontFamily: 'Wide', fontSize: 30, letterSpacing: '0.22em' }}>
            {wordmark}
          </div>
        </div>
        <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'flex-end' }}>
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
          <img src={symbolDataUri()} width={233} height={300} />
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'Display', data: display, weight: 600, style: 'normal' },
        { name: 'Wide', data: wide, weight: 600, style: 'normal' },
        { name: 'Mono', data: mono, weight: 500, style: 'normal' },
      ],
    },
  );
}
