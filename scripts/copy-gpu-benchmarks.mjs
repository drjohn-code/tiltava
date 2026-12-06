#!/usr/bin/env node
/**
 * Copies detect-gpu's benchmark data into public/gpu-benchmarks so GPU tier
 * detection reads it from this site instead of unpkg.com (no third-party
 * request). Runs before `dev` and `build`; the output is git-ignored.
 */
import { cp, mkdir, readdir, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const pkgDir = path.dirname(require.resolve('detect-gpu/package.json'));
const from = path.join(pkgDir, 'dist', 'benchmarks');
const to = path.join(root, 'public', 'gpu-benchmarks');

await rm(to, { recursive: true, force: true });
await mkdir(to, { recursive: true });
await cp(from, to, { recursive: true });
const files = (await readdir(to)).filter((f) => f.endsWith('.json'));
console.log(`gpu-benchmarks: copied ${files.length} files to public/gpu-benchmarks`);
