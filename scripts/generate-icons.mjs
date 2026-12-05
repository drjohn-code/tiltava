#!/usr/bin/env node
/**
 * Generates the favicon set and brand PNGs from the logo symbol (BUILD-PROMPT §6.4):
 *   public/icon.svg                 symbol on a Steel rounded square
 *   public/favicon-{16,32,48}.png   same, rasterised
 *   public/favicon.ico              16/32/48 PNGs in one ICO
 *   public/apple-icon.png           180 px, full Steel square (iOS rounds it)
 *   public/brand/tiltava-symbol-on-{light,dark}.svg   copies of brand/ with an accessible name
 *   public/brand/tiltava-logo-512.png                 transparent symbol for Organization schema
 *
 * Run with `npm run icons`. Re-run whenever brand/ changes.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = path.join(root, 'public');
const STEEL = '#0F1B2D';

async function readSymbol(name) {
  const svg = await readFile(path.join(root, 'brand', name), 'utf8');
  const inner = svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  return { svg, inner };
}

/** The symbol's paths span x −25.98…77.94 and y −90…45. Centre them in a 512 square. */
function onSquare(inner, { rounded }) {
  const size = 512;
  const symbolH = 135;
  const scale = 340 / symbolH;
  const cx = (-25.98 + 77.94) / 2;
  const cy = (-90 + 45) / 2;
  const tx = size / 2 - cx * scale;
  const ty = size / 2 - cy * scale;
  const rect = rounded
    ? `<rect width="${size}" height="${size}" rx="112" fill="${STEEL}"/>`
    : `<rect width="${size}" height="${size}" fill="${STEEL}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">${rect}<g transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${scale.toFixed(4)})">${inner}</g></svg>`;
}

/** Minimal ICO writer: one PNG-compressed image per entry (supported by all current browsers). */
function buildIco(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  const entries = [];
  let offset = 6 + 16 * pngs.length;
  for (const { size, data } of pngs) {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0);
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt8(0, 2);
    e.writeUInt8(0, 3);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += data.length;
    entries.push(e);
  }
  return Buffer.concat([header, ...entries, ...pngs.map((p) => p.data)]);
}

function withAccessibleName(svg) {
  return svg.replace('<svg ', '<svg role="img" aria-label="Tiltava" ');
}

async function main() {
  await mkdir(path.join(pub, 'brand'), { recursive: true });
  const light = await readSymbol('tiltava-symbol-on-light.svg');
  const dark = await readSymbol('tiltava-symbol-on-dark.svg');

  // Brand copies (CLAUDE.md: copy the symbols to public/brand/).
  await writeFile(
    path.join(pub, 'brand', 'tiltava-symbol-on-light.svg'),
    withAccessibleName(light.svg),
  );
  await writeFile(
    path.join(pub, 'brand', 'tiltava-symbol-on-dark.svg'),
    withAccessibleName(dark.svg),
  );

  // Favicons: the on-dark symbol on a Steel rounded square.
  const iconSvg = onSquare(dark.inner, { rounded: true });
  await writeFile(path.join(pub, 'icon.svg'), iconSvg);

  const pngs = [];
  for (const size of [16, 32, 48]) {
    const data = await sharp(Buffer.from(iconSvg), { density: 384 })
      .resize(size, size)
      .png({ compressionLevel: 9 })
      .toBuffer();
    await writeFile(path.join(pub, `favicon-${size}.png`), data);
    pngs.push({ size, data });
  }
  await writeFile(path.join(pub, 'favicon.ico'), buildIco(pngs));

  const appleSvg = onSquare(dark.inner, { rounded: false });
  await sharp(Buffer.from(appleSvg), { density: 384 })
    .resize(180, 180)
    .png({ compressionLevel: 9 })
    .toFile(path.join(pub, 'apple-icon.png'));

  // Organization logo for JSON-LD: transparent, light-background variant.
  await sharp(Buffer.from(light.svg), { density: 600 })
    .resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9 })
    .toFile(path.join(pub, 'brand', 'tiltava-logo-512.png'));

  console.log('Icons written to public/');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
