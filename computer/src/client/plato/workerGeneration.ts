// One build, one worker cache.
//
// A page that arrives over the network is the newest build: every worker generation answers a
// navigation from the network first. The service worker that controls that page can still be the
// one an earlier build installed, and it answers every file whose name carries no content hash
// (the canonical crystal, the optics kernel) from its own cache, whatever query the request has.
// The worker of this build installs in the background and takes control only after it has
// precached everything, which is seconds later than the page's first reads.
//
// So before the page reads anything, it asks the worker in control which build it is. When that is
// another build, the page retires that worker's cache. The worker then finds nothing to answer
// from and passes every read to the network, exactly as it would for a first visit.
//
// The page knows its own build from <meta name="aq-build">, which the build writes with the same
// value as the worker's PRECACHE_VERSION (scripts/inject-sw-precache.mjs).

export const WORKER_CACHE_PREFIX = 'aquarius-computer-';
/** The value the page shell carries before a build writes the real one. */
export const UNBUILT = 'dev';
const STATUS = 'aq-sw-status';

export interface WorkerLike {
  postMessage(message: unknown): void;
}

export interface WorkerContainerLike {
  controller: WorkerLike | null;
  addEventListener(type: 'message', listener: (event: { data?: unknown }) => void): void;
  removeEventListener(type: 'message', listener: (event: { data?: unknown }) => void): void;
  startMessages?: () => void;
}

export interface CacheStorageLike {
  keys(): Promise<string[]>;
  delete(name: string): Promise<boolean>;
}

export interface WorkerGeneration {
  /** The build of the page, or null when the page shell names none. */
  build: string | null;
  /** The build of the worker in control: a version, 'silent' when it gave none, null when no worker is in control. */
  controller: string | null;
  /** Names of the worker caches this call retired. */
  retired: string[];
}

/** The build the page shell names, or null for an unbuilt shell. */
export function pageBuild(doc: { querySelector(selector: string): { getAttribute(name: string): string | null } | null } | null): string | null {
  const value = doc?.querySelector('meta[name="aq-build"]')?.getAttribute('content')?.trim() ?? '';
  return /^[0-9a-f]{8,64}$/.test(value) ? value : null;
}

/** The build of the worker in control, or null when it does not say within `waitMs`. */
export function askWorkerBuild(container: WorkerContainerLike, waitMs: number): Promise<string | null> {
  return new Promise((resolve) => {
    const controller = container.controller;
    if (!controller) {
      resolve(null);
      return;
    }
    let settled = false;
    const finish = (value: string | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      container.removeEventListener('message', onMessage);
      resolve(value);
    };
    const onMessage = (event: { data?: unknown }) => {
      const data = event.data as { type?: unknown; version?: unknown } | null | undefined;
      if (data && data.type === STATUS) finish(typeof data.version === 'string' && data.version ? data.version : null);
    };
    const timer = setTimeout(() => finish(null), waitMs);
    try {
      container.addEventListener('message', onMessage);
      // Replies are held until the document has parsed unless the page asks for them
      container.startMessages?.();
      controller.postMessage({ type: STATUS });
    } catch {
      finish(null);
    }
  });
}

/**
 * Retires the cache of a controlling worker of another build. A worker that names its build loses
 * its own cache; a worker that names none loses every worker cache except this build's.
 * A page with no worker in control, or under the worker of its own build, changes nothing.
 */
export async function settleWorkerGeneration(input: {
  build: string | null;
  container: WorkerContainerLike | null;
  caches: CacheStorageLike | null;
  waitMs?: number;
}): Promise<WorkerGeneration> {
  const { build, container, caches } = input;
  if (!build || build === UNBUILT || !container || !container.controller || !caches) {
    return { build, controller: null, retired: [] };
  }
  const named = await askWorkerBuild(container, input.waitMs ?? 400);
  if (named === build) return { build, controller: named, retired: [] };

  const own = `${WORKER_CACHE_PREFIX}${build}`;
  const retired: string[] = [];
  try {
    for (const name of await caches.keys()) {
      if (!name.startsWith(WORKER_CACHE_PREFIX) || name === own) continue;
      if (named !== null && name !== `${WORKER_CACHE_PREFIX}${named}`) continue;
      if (await caches.delete(name)) retired.push(name);
    }
  } catch {
    // Cache Storage is closed to this context: the page reads what the worker gives it
  }
  return { build, controller: named ?? 'silent', retired };
}

/** The same, for the page this module runs in. */
export function settleWorkerGenerationInBrowser(): Promise<WorkerGeneration> {
  const none: WorkerGeneration = { build: null, controller: null, retired: [] };
  try {
    if (typeof document === 'undefined' || typeof navigator === 'undefined') return Promise.resolve(none);
    const container = 'serviceWorker' in navigator ? (navigator.serviceWorker as unknown as WorkerContainerLike) : null;
    const storage = typeof caches !== 'undefined' ? (caches as unknown as CacheStorageLike) : null;
    return settleWorkerGeneration({ build: pageBuild(document), container, caches: storage }).catch(() => none);
  } catch {
    return Promise.resolve(none);
  }
}
