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

// The page shell names its build (src/client/plato/workerGeneration.ts reads it).
const shellPath = join(distDir, 'index.html');
const buildMeta = /<meta name="aq-build" content="[^"]*">/;
const UNBUILT_META = '<meta name="aq-build" content="dev">';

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
  // The shell is hashed as built: the build it names is written after the hash is known, so a
  // second run over the same files gives the same version.
  const hashed = file === shellPath ? Buffer.from(bytes.toString('utf8').replace(buildMeta, UNBUILT_META)) : bytes;
  hash.update(url).update('\0').update(hashed).update('\0');
}

const version = hash.digest('hex').slice(0, 16);
const sw = readFileSync(swPath, 'utf8');
const versionLine = /^const PRECACHE_VERSION = .*\/\*__AQ_PRECACHE_VERSION__\*\/$/m;
const manifestLine = /^const PRECACHE_URLS = .*\/\*__AQ_PRECACHE_MANIFEST__\*\/$/m;
if (!versionLine.test(sw) || !manifestLine.test(sw)) {
  throw new Error(`${swPath} is missing the precache markers`);
}

// The canonical crystal of this build: its manifest must describe the image that is shipped.
const canonicalLine = /^const CANONICAL_CRYSTAL_SHA256 = .*\/\*__AQ_CANONICAL_SHA256__\*\/$/m;
if (!canonicalLine.test(sw)) throw new Error(`${swPath} is missing the canonical crystal marker`);
const canonical = JSON.parse(readFileSync(join(distDir, 'dwelling', 'canonical.json'), 'utf8'));
const crystalBytes = readFileSync(join(distDir, 'dwelling', 'founding-crystal.mcry'));
const crystalSha256 = createHash('sha256').update(crystalBytes).digest('hex');
if (canonical.sha256 !== crystalSha256 || canonical.bytes !== crystalBytes.byteLength) {
  throw new Error(`dwelling/canonical.json (sha256 ${String(canonical.sha256).slice(0, 12)}) does not describe dwelling/founding-crystal.mcry (sha256 ${crystalSha256.slice(0, 12)}); run node scripts/write-canonical-manifest.mjs`);
}

const next = sw
  .replace(versionLine, `const PRECACHE_VERSION = ${JSON.stringify(version)}; /*__AQ_PRECACHE_VERSION__*/`)
  .replace(manifestLine, `const PRECACHE_URLS = ${JSON.stringify(urls)}; /*__AQ_PRECACHE_MANIFEST__*/`)
  .replace(canonicalLine, `const CANONICAL_CRYSTAL_SHA256 = ${JSON.stringify(crystalSha256)}; /*__AQ_CANONICAL_SHA256__*/`);
writeFileSync(swPath, next);

// The page shell names the same build as the worker, so a page can tell whether the worker in
// control of it is this build's.
const shell = readFileSync(shellPath, 'utf8');
if (!buildMeta.test(shell)) throw new Error(`${shellPath} is missing <meta name="aq-build">`);
writeFileSync(shellPath, shell.replace(buildMeta, `<meta name="aq-build" content="${version}">`));

const mib = (totalBytes / (1024 * 1024)).toFixed(2);
console.log(`sw.js precache: ${urls.length} files, ${mib} MiB, version ${version}, canonical crystal release ${canonical.release} sha256 ${crystalSha256.slice(0, 12)}`);
for (const required of ['/', '/visualizer/', '/manifest.webmanifest', '/dwelling/canonical.json', '/dwelling/founding-crystal.mcry', '/fonts/budmax.woff2']) {
  if (!urls.includes(required)) throw new Error(`precache manifest is missing ${required}`);
}
if (!urls.some((u) => u.startsWith('/runtime/fixtures/boot/'))) {
  throw new Error('precache manifest is missing the Linux runtime boot image');
}
statSync(swPath);
