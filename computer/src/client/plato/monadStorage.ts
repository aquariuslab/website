import { ensurePersonalCrystalState, mergeCrystalLattice } from './crystalMorphology';
// plato/monadStorage.ts — identity merge, crystal import / export, and the retired browser tiers
//
// A browser no longer holds an identity. On the collective web vessel the crystal is the upstream
// canonical image, read by digest on every load (plato/vessel.ts); on the sovereign local computer
// the personal overlay is sealed on disk by the local server. Earlier builds kept the whole
// identity in four browser tiers (an OPFS Pass-H crystal `plato-monad-identity.aqss`, Cache
// Storage, IndexedDB and a localStorage JSON copy of about 2.66 MB) and merged them over the
// founding crystal at boot, which let a stale local copy shadow a newer canonical crystal and
// pushed localStorage over its quota. What remains here of those tiers is their names: one
// read of what an earlier build left (so a local computer can carry it into its overlay and a web
// visit can keep its salt), and their removal.

import {
  MAX_MONAD_PATHWAYS,
  MAX_SAVED_IR_MODULES,
  computeIdentityVaultSeal,
  computeStageProgress,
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
/** The visitor's own utterances and spectra, which earlier builds also kept in localStorage. */
const LS_ENTRANTS_KEY = 'aquarius.dwelling.the-one.local.v1';

interface OpfsFileHandleLike {
  getFile(): Promise<File>;
}

interface OpfsDirHandleLike {
  getFileHandle(name: string, opts?: { create?: boolean }): Promise<OpfsFileHandleLike>;
  removeEntry(name: string): Promise<void>;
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

function openExistingIdb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME);
      let created = false;
      req.onupgradeneeded = () => {
        // The database did not exist: nothing was left here, and nothing is created.
        created = true;
        req.transaction?.abort();
      };
      req.onsuccess = () => {
        if (created || !req.result.objectStoreNames.contains(IDB_STORE)) {
          req.result.close();
          resolve(null);
        } else {
          resolve(req.result);
        }
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function readFromIdb(): Promise<MonadIdentity | null> {
  const db = await openExistingIdb();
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

async function readFromCacheStorage(): Promise<MonadIdentity | null> {
  if (typeof caches === 'undefined') return null;
  try {
    if (!(await caches.has(CACHE_NAME))) return null;
    const cache = await caches.open(CACHE_NAME);
    const match = await cache.match(CACHE_KEY);
    if (!match) return null;
    const parsed = (await match.json()) as MonadIdentity;
    return parsed && parsed.schema === 'plato.monad.identity.v1' ? parsed : null;
  } catch {
    return null;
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
 * What an earlier build left in this browser, read once and written nowhere: the identity of the
 * tier with the highest epoch (then the most imprints), or null. The collective web vessel takes
 * only its personal salt from it; the sovereign local computer carries it into its overlay.
 */
export async function readLegacyBrowserIdentity(): Promise<MonadIdentity | null> {
  const [fromOpfs, fromCache, fromIdb] = await Promise.all([readFromOpfs(), readFromCacheStorage(), readFromIdb()]);
  const candidates = [fromOpfs, fromCache, fromIdb, readFromLocalStorage()].filter((x): x is MonadIdentity => x !== null);
  if (candidates.length === 0) return null;
  candidates.sort((a, b) => b.epoch - a.epoch || b.totalImprints - a.totalImprints);
  return candidates[0];
}

/**
 * Removes the four identity tiers and the local utterance log of earlier builds. After this the
 * browser holds no identity and no transcript; the names removed are returned.
 */
export async function retireLegacyBrowserTiers(): Promise<string[]> {
  const retired: string[] = [];
  try {
    for (const key of [LS_KEY, LS_ENTRANTS_KEY]) {
      if (localStorage.getItem(key) !== null) {
        localStorage.removeItem(key);
        retired.push(`localStorage:${key}`);
      }
    }
  } catch {
    // storage is not available in this context
  }
  try {
    if (typeof caches !== 'undefined' && (await caches.has(CACHE_NAME)) && (await caches.delete(CACHE_NAME))) {
      retired.push(`cache:${CACHE_NAME}`);
    }
  } catch {
    // Cache Storage is not available in this context
  }
  if (typeof indexedDB !== 'undefined') {
    // The handle that answers "was it there" is closed before the delete: an open handle of this
    // page would hold the delete back until the page is gone.
    const held = await openExistingIdb();
    const existed = held !== null;
    held?.close();
    await new Promise<void>((resolve) => {
      try {
        const req = indexedDB.deleteDatabase(IDB_NAME);
        req.onsuccess = () => resolve();
        req.onerror = () => resolve();
        req.onblocked = () => resolve();
      } catch {
        resolve();
      }
    });
    if (existed) retired.push(`indexedDB:${IDB_NAME}`);
  }
  const root = await getOpfsRoot();
  if (root) {
    try {
      await root.removeEntry(OPFS_FILE);
      retired.push(`opfs:${OPFS_FILE}`);
    } catch {
      // no such file
    }
  }
  return retired;
}
