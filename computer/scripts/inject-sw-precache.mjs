#!/usr/bin/env node
// Rewrites dist/client/sw.js with the exact list of every built file in dist/client and a
// content hash of those files, so the service worker precaches the whole computer for offline use.
//
// Usage: node scripts/inject-sw-precache.mjs [distDir]
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';

const distDir = resolve(process.argv[2] ?? 'dist/client');
const swPath = join(distDir, 'sw.js');

// Files the worker itself or the platform consumes; never fetched by the page.
const EXCLUDE = new Set(['sw.js', '_headers', '_redirects', '.assetsignore']);
const MAX_ASSET_BYTES = 25 * 1024 * 1024;

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

/** Maps a file path to the URL that serves it: index.html files are served at their directory. */
function toUrl(file) {
  const rel = relative(distDir, file).split(sep).join('/');
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return `/${rel.slice(0, -'index.html'.length)}`;
  return `/${rel}`;
}

const files = walk(distDir)
  .filter((file) => !EXCLUDE.has(relative(distDir, file).split(sep).join('/')))
  .sort();

const hash = createHash('sha256');
let totalBytes = 0;
const urls = [];
for (const file of files) {
  const bytes = readFileSync(file);
  if (bytes.byteLength >= MAX_ASSET_BYTES) {
    throw new Error(`${file} is ${bytes.byteLength} B, over the 25 MiB per-asset limit`);
  }
  const url = toUrl(file);
  urls.push(url);
  totalBytes += bytes.byteLength;
  hash.update(url).update('\0').update(bytes).update('\0');
}

const version = hash.digest('hex').slice(0, 16);
const sw = readFileSync(swPath, 'utf8');
const versionLine = /^const PRECACHE_VERSION = .*\/\*__AQ_PRECACHE_VERSION__\*\/$/m;
const manifestLine = /^const PRECACHE_URLS = .*\/\*__AQ_PRECACHE_MANIFEST__\*\/$/m;
if (!versionLine.test(sw) || !manifestLine.test(sw)) {
  throw new Error(`${swPath} is missing the precache markers`);
}

const next = sw
  .replace(versionLine, `const PRECACHE_VERSION = ${JSON.stringify(version)}; /*__AQ_PRECACHE_VERSION__*/`)
  .replace(manifestLine, `const PRECACHE_URLS = ${JSON.stringify(urls)}; /*__AQ_PRECACHE_MANIFEST__*/`);
writeFileSync(swPath, next);

const mib = (totalBytes / (1024 * 1024)).toFixed(2);
console.log(`sw.js precache: ${urls.length} files, ${mib} MiB, version ${version}`);
for (const required of ['/', '/visualizer/', '/manifest.webmanifest']) {
  if (!urls.includes(required)) throw new Error(`precache manifest is missing ${required}`);
}
if (!urls.some((u) => u.startsWith('/runtime/fixtures/boot/'))) {
  throw new Error('precache manifest is missing the Linux runtime boot image');
}
statSync(swPath);
