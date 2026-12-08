#!/usr/bin/env node
// Builds the embedded visualizer (VITE_EMBED_BASE=/visualizer/) from a sibling checkout of
// aquariuslab/visualizer and copies it into public/visualizer/ so computer serves it same-origin.
//
// Usage: node scripts/sync-visualizer.mjs [path-to-visualizer-checkout]   (default ../aquarius-visualizer)
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const visualizerDir = resolve(process.argv[2] ?? join(root, '..', 'aquarius-visualizer'));
const outDir = join(visualizerDir, 'dist-embed');
const dest = join(root, 'public', 'visualizer');

// Standalone-only files; runtime fixtures resolve from computer's own /runtime/fixtures.
const SKIP = new Set(['runtime', 'og.jpg', 'sitemap.xml', 'llms.txt', '404.html']);

if (!existsSync(join(visualizerDir, 'package.json'))) {
  throw new Error(`no visualizer checkout at ${visualizerDir}`);
}

execFileSync('npx', ['vite', 'build'], {
  cwd: visualizerDir,
  stdio: 'inherit',
  env: { ...process.env, VITE_EMBED_BASE: '/visualizer/' },
});

rmSync(dest, { recursive: true, force: true });
cpSync(outDir, dest, {
  recursive: true,
  filter: (src) => !SKIP.has(src.slice(outDir.length + 1).split(/[\\/]/)[0]),
});
console.log(`visualizer embed copied to ${dest}`);
