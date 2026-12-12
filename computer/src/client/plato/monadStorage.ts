import { ensurePersonalCrystalState, forkSovereignMonadFromSeed, mergeCrystalLattice } from './crystalMorphology';
// plato/monadStorage.ts — 4-Tier Persistent Monad Identity Vault
// (OPFS Pass-H Crystal + Browser Cache Storage + IndexedDB + localStorage)
//
// The Monad's learned pathways (up to 512), saved Softspace IR modules (up to 64), stage mastery
// (Form -> Function -> Generalization -> Autopoiesis), and Pass-H vault seal live durably across
// OPFS binary crystal (`plato-monad-identity.aqss`), Cache Storage, IndexedDB, and localStorage.

import {
  MAX_MONAD_PATHWAYS,
  MAX_SAVED_IR_MODULES,
  computeIdentityVaultSeal,
  computeStageProgress,
  createFoundingMonadIdentity,
  packIdentityCrystal,
  unpackIdentityCrystal,
  type MonadIdentity,
  type MonadPathway,
  type SavedIrModule,
} from './monadPathways';

const OPFS_FILE = 'plato-monad-identity.aqss';
const CACHE_NAME = 'plato-monad-identity-v1';
const CACHE_KEY = '/__monad__/identity.json';
const IDB_NAME = 'plato_monad_identity_db';
const IDB_STORE = 'identity';
const IDB_KEY = 'primary';
const LS_KEY = 'plato.monad.identity.v1';

interface OpfsWritableLike {
  write(data: ArrayBuffer): Promise<void>;
  close(): Promise<void>;
}

interface OpfsFileHandleLike {
  getFile(): Promise<File>;
  createWritable(): Promise<OpfsWritableLike>;
}

interface OpfsDirHandleLike {
  getFileHandle(name: string, opts?: { create?: boolean }): Promise<OpfsFileHandleLike>;
}

async function getOpfsRoot(): Promise<OpfsDirHandleLike | null> {
  if (typeof navigator === 'undefined' || !navigator.storage) return null;
  const storage = navigator.storage as StorageManager & {
    getDirectory?: () => Promise<OpfsDirHandleLike>;
  };
  if (typeof storage.getDirectory !== 'function') return null;
  try {
    return await storage.getDirectory();
  } catch {
    return null;
  }
}

async function readFromOpfs(): Promise<MonadIdentity | null> {
  const root = await getOpfsRoot();
  if (!root) return null;
  try {
    const handle = await root.getFileHandle(OPFS_FILE);
    const file = await handle.getFile();
    const buf = new Uint8Array(await file.arrayBuffer());
    return unpackIdentityCrystal(buf);
  } catch {
    return null;
  }
}

async function writeToOpfs(identity: MonadIdentity): Promise<void> {
  const root = await getOpfsRoot();
  if (!root) return;
  try {
    const handle = await root.getFileHandle(OPFS_FILE, { create: true });
    const writable = await handle.createWritable();
    const crystal = packIdentityCrystal(identity);
    const copy = crystal.buffer.slice(
      crystal.byteOffset,
      crystal.byteOffset + crystal.byteLength
    ) as ArrayBuffer;
    await writable.write(copy);
    await writable.close();
  } catch {
    // Private browsing or OPFS unavailable degrades cleanly to Cache/IDB/localStorage
  }
}

function openIdb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function readFromIdb(): Promise<MonadIdentity | null> {
  const db = await openIdb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(IDB_KEY);
      req.onsuccess = () => {
        db.close();
        const val = req.result;
        resolve(val && val.schema === 'plato.monad.identity.v1' ? (val as MonadIdentity) : null);
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    } catch {
      db.close();
      resolve(null);
    }
  });
}

async function writeToIdb(identity: MonadIdentity): Promise<void> {
  const db = await openIdb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(identity, IDB_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

async function readFromCacheStorage(): Promise<MonadIdentity | null> {
  if (typeof caches === 'undefined') return null;
  try {
    const cache = await caches.open(CACHE_NAME);
    const match = await cache.match(CACHE_KEY);
    if (!match) return null;
    const parsed = (await match.json()) as MonadIdentity;
    return parsed && parsed.schema === 'plato.monad.identity.v1' ? parsed : null;
  } catch {
    return null;
  }
}

async function writeToCacheStorage(identity: MonadIdentity): Promise<void> {
  if (typeof caches === 'undefined') return;
  try {
    const cache = await caches.open(CACHE_NAME);
    const body = JSON.stringify(identity);
    await cache.put(
      CACHE_KEY,
      new Response(body, {
        headers: {
          'content-type': 'application/json; charset=utf-8',
          'x-monad-seal': identity.vaultSealHex,
        },
      })
    );
  } catch {
    // Private browsing or quota constraint degrades cleanly to OPFS/IDB/localStorage
  }
}

function readFromLocalStorage(): MonadIdentity | null {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as MonadIdentity;
    return parsed && parsed.schema === 'plato.monad.identity.v1' ? parsed : null;
  } catch {
    return null;
  }
}

function writeToLocalStorage(identity: MonadIdentity): void {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(identity));
  } catch {
    // Private mode or quota limit
  }
}

function bytesToBase64(bytes: Uint8Array): string {
  const CHUNK = 0x8000;
  let bin = '';
  for (let i = 0; i < bytes.length; i += CHUNK) {
    const slice = bytes.subarray(i, Math.min(bytes.length, i + CHUNK));
    for (let j = 0; j < slice.length; j++) {
      bin += String.fromCharCode(slice[j]);
    }
  }
  if (typeof btoa === 'function') {
    return btoa(bin);
  }
  return Buffer.from(bytes).toString('base64');
}

function base64ToBytes(b64: string): Uint8Array | null {
  try {
    const clean = b64.trim().replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (clean.length % 4)) % 4;
    const padded = clean + '='.repeat(padLen);
    if (typeof atob === 'function') {
      const bin = atob(padded);
      const out = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    }
    return new Uint8Array(Buffer.from(padded, 'base64'));
  } catch {
    return null;
  }
}

/**
 * Exports a MonadIdentity as a base64-encoded Pass-H `MCRY` tamper-evident binary crystal.
 */
export function exportIdentityCrystalBase64(identity: MonadIdentity): string {
  return bytesToBase64(packIdentityCrystal(identity));
}

/**
 * Verifies and imports a base64-encoded Pass-H `MCRY` identity crystal fail-closed.
 */
export function importIdentityCrystalBase64(b64: string): MonadIdentity | null {
  if (typeof b64 !== 'string' || !b64.trim()) return null;
  const bytes = base64ToBytes(b64);
  if (!bytes) return null;
  return unpackIdentityCrystal(bytes);
}

/**
 * Merges two Monad identities (e.g. local 4-tier OPFS/Cache/IDB/localStorage identity +
 * bundled Neon seed or edge/app absorbed pathways & compiled IR modules) without losing
 * local personal pathways, imprints, or saved Softspace IR modules.
 */
export function mergeMonadIdentities(local: MonadIdentity, remote: Partial<MonadIdentity>): MonadIdentity {
  const map = new Map<string, MonadPathway>();
  for (const p of local.pathways) map.set(p.id, p);
  if (Array.isArray(remote.pathways)) {
    for (const rp of remote.pathways) {
      const existing = map.get(rp.id);
      if (
        !existing ||
        rp.imprintCount > existing.imprintCount ||
        rp.fitness > existing.fitness ||
        ((rp.links?.length ?? 0) > (existing.links?.length ?? 0) && rp.imprintCount >= existing.imprintCount)
      ) {
        map.set(rp.id, rp);
      }
    }
  }
  const mergedPathways = Array.from(map.values());
  if (mergedPathways.length > MAX_MONAD_PATHWAYS) {
    mergedPathways.sort(
      (a, b) =>
        (b.source === 'seed' ? 1 : 0) - (a.source === 'seed' ? 1 : 0) ||
        b.imprintCount - a.imprintCount ||
        b.fitness - a.fitness
    );
    mergedPathways.length = MAX_MONAD_PATHWAYS;
  }

  const modMap = new Map<string, SavedIrModule>();
  if (Array.isArray(local.savedModules)) {
    for (const m of local.savedModules) {
      if (m && typeof m.moduleId === 'string') modMap.set(m.moduleId, m);
    }
  }
  if (Array.isArray(remote.savedModules)) {
    for (const rm of remote.savedModules) {
      if (!rm || typeof rm.moduleId !== 'string') continue;
      const existing = modMap.get(rm.moduleId);
      if (!existing || (rm.updatedAt || '') >= (existing.updatedAt || '')) {
        modMap.set(rm.moduleId, rm);
      }
    }
  }
  const savedModules = Array.from(modMap.values())
    .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
    .slice(0, MAX_SAVED_IR_MODULES);

  const totalImprints = Math.max(local.totalImprints, remote.totalImprints || 0, mergedPathways.length);
  const nextBase: Omit<MonadIdentity, 'vaultSealHex'> = {
    schema: 'plato.monad.identity.v1',
    identityId: local.identityId,
    createdAt: local.createdAt,
    updatedAt: new Date().toISOString(),
    epoch: Math.max(local.epoch, remote.epoch || 1),
    stageProgress: computeStageProgress(mergedPathways, totalImprints),
    totalImprints,
    totalSelfTrainBranches: Math.max(local.totalSelfTrainBranches, remote.totalSelfTrainBranches || 0),
    virtualHorizonExplored: (
      BigInt(local.virtualHorizonExplored || '0') > BigInt(remote.virtualHorizonExplored || '0')
        ? BigInt(local.virtualHorizonExplored || '0')
        : BigInt(remote.virtualHorizonExplored || '0')
    ).toString(),
    internetAbsorptions: Math.max(local.internetAbsorptions, remote.internetAbsorptions || 0),
    pathways: mergedPathways,
    ...(savedModules.length > 0 ? { savedModules } : {}),
  };
  const merged = { ...nextBase, crystal: mergeCrystalLattice(local.crystal, remote.crystal), vaultSealHex: '' };
  const ensured = ensurePersonalCrystalState(merged as MonadIdentity);
  return { ...ensured, vaultSealHex: computeIdentityVaultSeal(ensured) };
}

/**
 * Loads the Monad's persistent Identity across 4 browser tiers:
 * OPFS binary Pass-H crystal, Browser Cache Storage, IndexedDB, and localStorage.
 * Silently requests durable storage protection via `navigator.storage?.persist?.()`.
 */
export async function loadMonadIdentity(): Promise<MonadIdentity> {
  if (typeof navigator !== 'undefined') {
    void navigator.storage?.persist?.().catch(() => false);
  }

  const [fromOpfs, fromCache, fromIdb] = await Promise.all([
    readFromOpfs(),
    readFromCacheStorage(),
    readFromIdb(),
  ]);
  const fromLs = readFromLocalStorage();

  const candidates = [fromOpfs, fromCache, fromIdb, fromLs].filter(
    (x): x is MonadIdentity => x !== null
  );
  let identity: MonadIdentity;
  if (candidates.length === 0) {
    const uid = `monad-${Math.random().toString(16).slice(2, 10)}`;
    identity = forkSovereignMonadFromSeed(createFoundingMonadIdentity(uid), uid);
    await saveMonadIdentity(identity);
    return identity;
  }

  candidates.sort((a, b) => b.epoch - a.epoch || b.totalImprints - a.totalImprints);
  identity = candidates[0];
  for (let i = 1; i < candidates.length; i++) {
    identity = mergeMonadIdentities(identity, candidates[i]);
  }
  return ensurePersonalCrystalState(identity);
}

/**
 * Seals and persists the Monad's Identity across OPFS (`plato-monad-identity.aqss`),
 * Browser Cache Storage, IndexedDB, and localStorage.
 */
export async function saveMonadIdentity(identity: MonadIdentity): Promise<void> {
  writeToLocalStorage(identity);
  await Promise.all([
    writeToOpfs(identity),
    writeToCacheStorage(identity),
    writeToIdb(identity),
  ]);
}
