export function getApiBase(): string {
  const configured = (process.env.NEXT_PUBLIC_API_URL || "").trim().replace(/\/+$/, "");
  if (configured) {
    // Avoid HTTPS Mixed Content failures if an http:// URL was configured for NEXT_PUBLIC_API_URL
    if (
      typeof window !== "undefined" &&
      window.location.protocol === "https:" &&
      configured.startsWith("http://")
    ) {
      return "/proxy-api";
    }
    return configured;
  }

  // On deployed/non-local origins, route through Next.js same-origin server proxy
  if (
    typeof window !== "undefined" &&
    window.location.hostname !== "localhost" &&
    window.location.hostname !== "127.0.0.1"
  ) {
    return "/proxy-api";
  }

  return "http://localhost:8000";
}

interface CacheEntry<T> {
  ts: number;
  data: T;
}

const inflightJsonRequests = new Map<string, Promise<unknown>>();

export function readSessionCache<T>(key: string, ttlMs = 60000): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEntry<T>;
    if (!parsed || typeof parsed.ts !== "number" || Date.now() - parsed.ts > ttlMs) {
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
}

export function writeSessionCache<T>(key: string, data: T): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(key, JSON.stringify({ ts: Date.now(), data }));
  } catch {}
}

export function clearSessionCachePrefix(prefix: string): void {
  if (typeof window === "undefined") return;
  try {
    for (let i = sessionStorage.length - 1; i >= 0; i--) {
      const k = sessionStorage.key(i);
      if (k && k.startsWith(prefix)) {
        sessionStorage.removeItem(k);
      }
    }
  } catch {}
}

export class ApiHttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function fetchJsonWithCache<T>(
  cacheKey: string,
  url: string,
  headers: Record<string, string>,
  ttlMs = 45000,
  timeoutMs = 24000,
  shouldCache?: (data: T) => boolean
): Promise<T> {
  const cached = readSessionCache<T>(cacheKey, ttlMs);
  if (cached !== null && (!shouldCache || shouldCache(cached))) {
    return cached;
  }

  const existing = inflightJsonRequests.get(cacheKey);
  if (existing) {
    return existing as Promise<T>;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const reqPromise = fetch(url, { headers, signal: controller.signal })
    .then(async (res) => {
      if (!res.ok) {
        let detail = `Request failed (HTTP ${res.status})`;
        try {
          const body = await res.json();
          if (body?.detail) detail = body.detail;
        } catch {}
        throw new ApiHttpError(res.status, detail);
      }
      const data = (await res.json()) as T;
      if (!shouldCache || shouldCache(data)) {
        writeSessionCache(cacheKey, data);
      }
      return data;
    })
    .finally(() => {
      clearTimeout(timer);
      inflightJsonRequests.delete(cacheKey);
    });

  inflightJsonRequests.set(cacheKey, reqPromise);
  return reqPromise;
}
