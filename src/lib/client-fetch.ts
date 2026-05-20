type CacheEntry = { at: number; data: unknown };

const memory = new Map<string, CacheEntry>();
const inflight = new Map<string, Promise<unknown>>();

const DEFAULT_TTL_MS = 10 * 60 * 1000;

export async function fetchJsonCached<T>(url: string, ttlMs = DEFAULT_TTL_MS): Promise<T> {
  const now = Date.now();
  const hit = memory.get(url);
  if (hit && now - hit.at < ttlMs) return hit.data as T;

  const pending = inflight.get(url);
  if (pending) return pending as Promise<T>;

  const promise = fetch(url)
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json() as Promise<T>;
    })
    .then((data) => {
      memory.set(url, { at: Date.now(), data });
      inflight.delete(url);
      return data;
    })
    .catch((err) => {
      inflight.delete(url);
      throw err;
    });

  inflight.set(url, promise);
  return promise;
}

export function invalidateFetchCache(url?: string) {
  if (url) {
    memory.delete(url);
    inflight.delete(url);
    return;
  }
  memory.clear();
  inflight.clear();
}
