#!/usr/bin/env node
/**
 * Content QA (BUILD-PROMPT §13):
 *  1. Every [CONFIRM: …] / [PATVIRTINTI: …] marker in the site's code and
 *     content is listed in docs/CONFIRM.md (the generated index between the
 *     markers:start / markers:end comments).
 *  2. No unproven superlatives in copy (doc 06 §2.1). A line can opt out with
 *     the comment `superlative-ok` when the word is used literally.
 *
 * Usage:
 *   node scripts/check-content.mjs           check (CI)
 *   node scripts/check-content.mjs --write   regenerate the index in docs/CONFIRM.md
 *   node scripts/check-content.mjs --launch  also fail if any marker remains
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = new Set(process.argv.slice(2));
const WRITE = args.has('--write');
const LAUNCH = args.has('--launch');

const SCAN_ROOTS = ['app', 'components', 'content', 'lib', 'messages', '.env.example'];
const EXTENSIONS = new Set(['.ts', '.tsx', '.mdx', '.md', '.json', '.example']);
/** Files that talk *about* markers rather than containing real ones. */
const IGNORE_FILES = new Set(['lib/confirm.ts', 'lib/mdx/remark-confirm.ts']);
const COPY_ROOTS = ['content', 'messages'];

const MARKER = /\[(CONFIRM|PATVIRTINTI)(?::\s*([^\]]*))?\]/g;
const START = '<!-- markers:start -->';
const END = '<!-- markers:end -->';

const SUPERLATIVES = [
  // English (doc 06 §2.1)
  /\bbest\b/i,
  /\bgreatest\b/i,
  /\bfastest\b/i,
  /\bleading\b/i,
  /\bhighest[- ]quality\b/i,
  /\bworld[- ]class\b/i,
  /\bnumber one\b/i,
  /\bunrivall?ed\b/i,
  /\bunbeatable\b/i,
  // Lithuanian equivalents
  /(?<!\p{L})geriaus\p{L}*/iu,
  /(?<!\p{L})greičiaus\p{L}*/iu,
  /(?<!\p{L})pirmaujanč\p{L}*/iu,
  /(?<!\p{L})pirmaujant\p{L}*/iu,
  /(?<!\p{L})aukščiausi\p{L}* kokyb\p{L}*/iu,
  /(?<!\p{L})lyderi\p{L}*/iu,
  /(?<!\p{L})nepralenkiam\p{L}*/iu,
];

async function walk(rel) {
  const abs = path.join(root, rel);
  let entries;
  try {
    entries = await readdir(abs, { withFileTypes: true });
  } catch {
    return [rel]; // a single file
  }
  const files = [];
  for (const e of entries) {
    const child = path.posix.join(rel, e.name);
    if (e.isDirectory()) files.push(...(await walk(child)));
    else files.push(child);
  }
  return files;
}

async function collectFiles() {
  const files = [];
  for (const r of SCAN_ROOTS) {
    for (const f of await walk(r)) {
      if (IGNORE_FILES.has(f)) continue;
      if (f.includes('/_examples/')) continue;
      if (EXTENSIONS.has(path.extname(f)) || f.endsWith('.env.example')) files.push(f);
    }
  }
  return files.sort();
}

function findMarkers(file, text) {
  const out = [];
  for (const m of text.matchAll(MARKER)) {
    const detail = (m[2] ?? '').trim();
    if (detail === '…' || detail === '...') continue; // documentation examples
    out.push({ file, kind: m[1], detail });
  }
  return out;
}

function renderIndex(markers) {
  if (markers.length === 0) return `${START}\n_No markers in the code or content._\n${END}`;
  const byFile = new Map();
  for (const m of markers) {
    const key = m.file;
    if (!byFile.has(key)) byFile.set(key, new Map());
    const label = m.detail || '(no description)';
    const counts = byFile.get(key);
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  const lines = [START, '', '| File | Marker | Count |', '|---|---|---|'];
  for (const [file, counts] of byFile) {
    for (const [label, count] of counts) {
      lines.push(`| \`${file}\` | ${label.replace(/\|/g, '\\|')} | ${count} |`);
    }
  }
  lines.push('', `_${markers.length} markers in ${byFile.size} files._`, '', END);
  return lines.join('\n');
}

async function main() {
  const files = await collectFiles();
  const markers = [];
  const superlatives = [];

  for (const file of files) {
    const text = await readFile(path.join(root, file), 'utf8');
    markers.push(...findMarkers(file, text));
    if (COPY_ROOTS.some((r) => file.startsWith(`${r}/`))) {
      text.split('\n').forEach((line, i) => {
        if (line.includes('superlative-ok')) return;
        for (const re of SUPERLATIVES) {
          const hit = line.match(re);
          if (hit) superlatives.push(`${file}:${i + 1}  "${hit[0]}"`);
        }
      });
    }
  }

  const confirmPath = path.join(root, 'docs', 'CONFIRM.md');
  const doc = await readFile(confirmPath, 'utf8');
  const start = doc.indexOf(START);
  const end = doc.indexOf(END);
  if (start === -1 || end === -1) {
    console.error(`docs/CONFIRM.md must contain ${START} and ${END}.`);
    process.exit(1);
  }
  const index = renderIndex(markers);
  const current = doc.slice(start, end + END.length);
  let failed = false;

  if (WRITE) {
    await writeFile(confirmPath, doc.slice(0, start) + index + doc.slice(end + END.length));
    console.log(`docs/CONFIRM.md: index updated (${markers.length} markers).`);
  } else if (current !== index) {
    console.error(
      'docs/CONFIRM.md is out of date with the markers in the code. Run: npm run confirm:update',
    );
    failed = true;
  } else {
    console.log(`Markers: ${markers.length}, all listed in docs/CONFIRM.md.`);
  }

  if (superlatives.length) {
    console.error('Unproven superlatives found (doc 06 §2.1):');
    for (const s of superlatives) console.error(`  ${s}`);
    failed = true;
  } else {
    console.log('Superlatives: none.');
  }

  if (LAUNCH && markers.length) {
    console.error(
      `Launch check: ${markers.length} unconfirmed facts remain (see docs/CONFIRM.md).`,
    );
    failed = true;
  }

  process.exit(failed ? 1 : 0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
