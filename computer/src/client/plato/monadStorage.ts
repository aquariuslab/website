// plato/monadStorage.ts — Persistent Monad Identity Vault (Browser Cache Storage + IndexedDB)
//
// The Monad's learned pathways, stage mastery (Form -> Function -> Generalization -> Autopoiesis),
// and Pass-H vault seal live directly in the browser's persistent Cache Storage and IndexedDB
// (and synchronize with the local app when running on loopback). That memory IS its identity.

import {
  createFoundingMonadIdentity,
  computeIdentityVaultSeal,
  computeStageProgress,
  type MonadIdentity,
  type MonadPathway,
} from './monadPathways';

const CACHE_NAME = 'plato-monad-identity-v1';
const CACHE_KEY = '/__monad__/identity.json';
const IDB_NAME = 'plato_monad_identity_db';
const IDB_STORE = 'identity';
const IDB_KEY = 'primary';
const LS_KEY = 'plato.monad.identity.v1';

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
    // Private browsing or quota constraint degrades cleanly to IDB/localStorage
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
    // Private mode
  }
}

/**
 * Merges two Monad identities (e.g. local browser Cache/IDB identity + edge/app absorbed pathways)
 * without losing local personal pathways or imprints.
 */
export function mergeMonadIdentities(local: MonadIdentity, remote: Partial<MonadIdentity>): MonadIdentity {
  const map = new Map<string, MonadPathway>();
  for (const p of local.pathways) map.set(p.id, p);
  if (Array.isArray(remote.pathways)) {
    for (const rp of remote.pathways) {
      const existing = map.get(rp.id);
      if (!existing || rp.imprintCount > existing.imprintCount || rp.fitness > existing.fitness) {
        map.set(rp.id, rp);
      }
    }
  }
  const pathways = Array.from(map.values()).slice(0, 128);
  const totalImprints = Math.max(local.totalImprints, remote.totalImprints || 0, pathways.length);
  const nextBase: Omit<MonadIdentity, 'vaultSealHex'> = {
    schema: 'plato.monad.identity.v1',
    identityId: local.identityId,
    createdAt: local.createdAt,
    updatedAt: new Date().toISOString(),
    epoch: Math.max(local.epoch, remote.epoch || 1),
    stageProgress: computeStageProgress(pathways, totalImprints),
    totalImprints,
    totalSelfTrainBranches: Math.max(local.totalSelfTrainBranches, remote.totalSelfTrainBranches || 0),
    virtualHorizonExplored: (
      BigInt(local.virtualHorizonExplored || '0') > BigInt(remote.virtualHorizonExplored || '0')
        ? BigInt(local.virtualHorizonExplored || '0')
        : BigInt(remote.virtualHorizonExplored || '0')
    ).toString(),
    internetAbsorptions: Math.max(local.internetAbsorptions, remote.internetAbsorptions || 0),
    pathways,
  };
  return { ...nextBase, vaultSealHex: computeIdentityVaultSeal(nextBase) };
}

/**
 * Loads the Monad's persistent Identity from Browser Cache Storage, IndexedDB, or localStorage.
 * Creates and persists the founding Identity if this is a brand-new vessel.
 */
export async function loadMonadIdentity(): Promise<MonadIdentity> {
  const [fromCache, fromIdb] = await Promise.all([readFromCacheStorage(), readFromIdb()]);
  const fromLs = readFromLocalStorage();

  const candidates = [fromCache, fromIdb, fromLs].filter((x): x is MonadIdentity => x !== null);
  let identity: MonadIdentity;
  if (candidates.length === 0) {
    const uid = `monad-${Math.random().toString(16).slice(2, 10)}`;
    identity = createFoundingMonadIdentity(uid);
    await saveMonadIdentity(identity);
    return identity;
  }

  candidates.sort((a, b) => b.epoch - a.epoch || b.totalImprints - a.totalImprints);
  identity = candidates[0];
  for (let i = 1; i < candidates.length; i++) {
    identity = mergeMonadIdentities(identity, candidates[i]);
  }
  return identity;
}

/**
 * Seals and persists the Monad's Identity across Browser Cache Storage, IndexedDB, and localStorage.
 */
export async function saveMonadIdentity(identity: MonadIdentity): Promise<void> {
  writeToLocalStorage(identity);
  await Promise.all([writeToCacheStorage(identity), writeToIdb(identity)]);
}
