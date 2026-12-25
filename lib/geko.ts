/**
 * Tiny HTTP layer for talking to mgeko.cc from the server only.
 * mgeko.cc has no public documented API, so we hit the same endpoints its own
 * frontend uses (/api/most-viewed/, /browse-comics/data/, /manga/<slug>/...)
 * and normalise whatever comes back into JSON for the client.
 */

const BASE = process.env.MGEKO_BASE_URL ?? "https://www.mgeko.cc";

const UA =
  process.env.MGEKO_UA ??
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

/** very small in-process cache so a burst of client fetches doesn't hammer upstream */
const cache = new Map<string, { at: number; data: unknown }>();
const DEFAULT_TTL = 5 * 60 * 1000;

export function cacheGet<T>(key: string): T | null {
  const hit = cache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > DEFAULT_TTL) {
    cache.delete(key);
    return null;
  }
  return hit.data as T;
}

export function cacheSet(key: string, data: unknown) {
  if (cache.size > 400) cache.clear();
  cache.set(key, { at: Date.now(), data });
}

export function upstreamUrl(path: string, params?: Record<string, string | undefined>) {
  const url = new URL(path.startsWith("http") ? path : `${BASE}${path}`);
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== "") url.searchParams.set(k, v);
    }
  }
  return url.toString();
}

export async function getText(
  url: string,
  init?: { referer?: string; timeout?: number }
): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), init?.timeout ?? 20000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": UA,
        Accept:
          "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
        ...(init?.referer ? { Referer: init.referer } : {}),
      },
      cache: "no-store",
      redirect: "follow",
    });
    if (!res.ok) throw new Error(`Upstream ${res.status} for ${url}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

export async function getJson<T = unknown>(
  url: string,
  init?: { referer?: string; timeout?: number }
): Promise<T> {
  const body = await getText(url, init);
  try {
    return JSON.parse(body) as T;
  } catch {
    throw new Error(`Upstream returned non-JSON for ${url}`);
  }
}

export function cleanText(raw?: string | null): string {
  if (!raw) return "";
  return decodeEntities(raw.replace(/\s+/g, " ")).trim();
}

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&#x27;": "'",
  "&#39;": "'",
  "&quot;": '"',
  "&quot": '"',
  "&lt;": "<",
  "&gt;": ">",
  "&nbsp;": " ",
  "&apos;": "'",
  "&#8217;": "\u2019",
  "&#8216;": "\u2018",
  "&#8230;": "\u2026",
  "&hellip;": "\u2026",
};

export function decodeEntities(input: string): string {
  return input
    .replace(/&(?:amp|#x27|#39|quot|quot|lt|gt|nbsp|apos|#8217|#8216|#8230|hellip);?/gi, (m) => {
      const key = m.endsWith(";") ? m : `${m};`;
      return ENTITIES[key] ?? ENTITIES[key.toLowerCase()] ?? m;
    })
    .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
}

export function slugFromMangaHref(href: string): string {
  const m = href.match(/\/manga\/([^/]+)/);
  return m ? m[1] : href.replace(/^\/+|\/+$/g, "");
}

export function slugFromReaderHref(href: string): string {
  const m = href.match(/\/reader\/[^/]+\/([^/]+)/);
  return m ? m[1] : "";
}

/**
 * mgeko serves covers either as absolute CDN urls or as `/media/manga_covers/x.jpg`.
 * Normalise to the CDN host so the browser can hot-link them.
 */
export function absCover(path?: string | null, size = "288x412"): string {
  if (!path) return "";
  const p = path.trim();
  if (p.startsWith("http")) return p;
  if (p.startsWith("/media/")) return `https://imgsrv5.com/avatar/${size}${p}`;
  if (p.startsWith("/")) return `https://www.mgeko.cc${p}`;
  return p;
}

export function num(raw?: string | null): number | null {
  if (!raw) return null;
  const n = Number(raw.replace(/[^\d.]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function jsonError(message: string, status = 502) {
  return Response.json({ error: message }, { status });
}
