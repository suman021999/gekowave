/**
 * Shared data service. Used by the /api/* route handlers AND by server
 * components, so there is exactly one place that knows how to talk to mgeko.cc.
 */
import "server-only";

import type {
  BrowseResult,
  ChapterLink,
  HomePayload,
  MangaCard,
  MangaDetail,
  ReaderPayload,
  TrendingManga,
} from "./types";
import {
  cacheGet,
  cacheSet,
  cleanText,
  getText,
  getJson,
  slugFromReaderHref,
  upstreamUrl,
} from "./geko";
import {
  parseBrowseHtml,
  parseChapterList,
  parseGenres,
  parseMangaDetail,
  parseMostViewed,
  parseReader,
} from "./parse";

const BROWSE_REFERER = "https://www.mgeko.cc/browse-comics/";

/* ---------------------------- trending ---------------------------- */

export async function trending(period: "1d" | "1w" | "1m", limit = 12): Promise<TrendingManga[]> {
  try {
    const payload = await getJson(upstreamUrl("/api/most-viewed/", { period }), {
      referer: "https://www.mgeko.cc/",
    });
    return parseMostViewed(payload).slice(0, limit);
  } catch {
    return [];
  }
}

/* ------------------------------ list ------------------------------ */

async function list(sort: string, limit = 12): Promise<MangaCard[]> {
  try {
    const raw = await getText(
      upstreamUrl("/browse-comics/data/", { sort, page: "1" }),
      { referer: BROWSE_REFERER }
    );
    const data = JSON.parse(raw) as { results_html?: string };
    return parseBrowseHtml(data.results_html ?? "").slice(0, limit);
  } catch {
    return [];
  }
}

/* ------------------------------- home ----------------------------- */

export async function homePayload(): Promise<HomePayload> {
  const cached = cacheGet<HomePayload>("home");
  if (cached) return cached;

  const [day, week, month, latest, newest] = await Promise.all([
    trending("1d"),
    trending("1w"),
    trending("1m"),
    list("latest", 12),
    list("recently_added", 12),
  ]);

  const payload: HomePayload = { trending: { day, week, month }, latest, newest };
  if (day.length || latest.length) cacheSet("home", payload);
  return payload;
}

/* ----------------------------- catalogue -------------------------- */

export interface CatalogueQuery {
  q?: string;
  status?: string;
  type?: string;
  sort?: string;
  genres?: string[];
  page?: number;
}

const SORTS = [
  "latest",
  "recently_added",
  "popular_daily",
  "popular_weekly",
  "popular_monthly",
  "popular_all_time",
  "rating",
  "az",
  "za",
];
const TYPES = ["manga", "manhwa", "manhua", "webtoon"];
const STATUS = ["ongoing", "completed", "hiatus"];

export async function browseCatalogue(query: CatalogueQuery): Promise<BrowseResult> {
  const sort = SORTS.includes(query.sort ?? "") ? (query.sort as string) : "latest";
  const type = TYPES.includes(query.type ?? "") ? query.type : undefined;
  const status = STATUS.includes(query.status ?? "") ? query.status : undefined;
  const q = query.q?.trim().slice(0, 120) || undefined;
  const page = Math.min(Math.max(Number(query.page ?? 1) || 1, 1), 1000);
  const genres = (query.genres ?? []).map((g) => g.trim()).filter(Boolean);

  const key = `browse:${JSON.stringify({ q, sort, type, status, genres, page })}`;
  const cached = cacheGet<BrowseResult>(key);
  if (cached) return cached;

  const raw = await getText(
    upstreamUrl("/browse-comics/data/", {
      q,
      sort,
      type,
      status,
      page: String(page),
      // NOTE: upstream treats a comma separated list as a UNION (Action OR
      // Romance), not an intersection. Same behaviour as their own UI.
      include_genres: genres.length ? genres.join(",") : undefined,
    }),
    { referer: BROWSE_REFERER }
  );

  const data = JSON.parse(raw) as {
    results_html?: string;
    total_results?: number | string;
    page?: number | string;
    num_pages?: number | string;
  };

  const result: BrowseResult = {
    items: parseBrowseHtml(data.results_html ?? ""),
    page: Number(data.page ?? page),
    totalPages: Number(data.num_pages ?? 1),
    totalResults: Number(data.total_results ?? 0),
  };

  if (result.items.length) cacheSet(key, result);
  return result;
}

export async function genreList(): Promise<{ value: string; label: string }[]> {
  const cached = cacheGet<{ value: string; label: string }[]>("genres");
  if (cached) return cached;
  const html = await getText(upstreamUrl("/browse-comics/"));
  const genres = parseGenres(html);
  if (genres.length) cacheSet("genres", genres);
  return genres;
}

/* ------------------------------ series ---------------------------- */

export async function mangaDetail(slug: string): Promise<MangaDetail> {
  const key = `manga:${slug}`;
  const cached = cacheGet<MangaDetail>(key);
  if (cached) return cached;

  const html = await getText(upstreamUrl(`/manga/${slug}/`), {
    referer: "https://www.mgeko.cc/",
  });
  const detail = parseMangaDetail(html, slug);

  // detail page only ships the first 50 chapters -> grab the full list
  if (detail.chapters.length >= 50) {
    try {
      const allHtml = await getText(upstreamUrl(`/manga/${slug}/all-chapters/`), {
        referer: `https://www.mgeko.cc/manga/${slug}/`,
      });
      const all = parseChapterList(allHtml);
      if (all.length) detail.chapters = all;
    } catch {
      /* keep partial list */
    }
  }

  if (detail.title) cacheSet(key, detail);
  return detail;
}

export async function chaptersOf(slug: string): Promise<ChapterLink[]> {
  try {
    const html = await getText(upstreamUrl(`/manga/${slug}/all-chapters/`), {
      referer: `https://www.mgeko.cc/manga/${slug}/`,
    });
    return parseChapterList(html);
  } catch {
    return [];
  }
}

/* ------------------------------ reader ---------------------------- */

function safeSlug(raw: string) {
  return raw.replace(/[^a-zA-Z0-9._-]/g, "").slice(0, 200);
}

export async function chapterPayload(
  mangaSlug: string,
  chapterSlug: string
): Promise<ReaderPayload | null> {
  const key = `reader:${chapterSlug}`;
  const cached = cacheGet<ReaderPayload>(key);
  if (cached) return cached;

  const candidates = [
    chapterSlug,
    chapterSlug.startsWith(`${mangaSlug}-`) ? chapterSlug : `${mangaSlug}-${chapterSlug}`,
  ];

  for (const candidate of candidates) {
    try {
      const html = await getText(upstreamUrl(`/reader/en/${candidate}/`), {
        referer: `https://www.mgeko.cc/manga/${mangaSlug}/`,
      });
      const parsed = parseReader(html);
      if (!parsed.pages.length) continue;

      // reuse the cached series info (chapters + cover) when we already have it
      const cachedDetail = cacheGet<MangaDetail>(`manga:${mangaSlug}`);
      let cover = cachedDetail?.cover ?? "";
      let chapters = cachedDetail?.chapters ?? [];
      if (!chapters.length) {
        try {
          const detail = await mangaDetail(mangaSlug);
          chapters = detail.chapters;
          cover = detail.cover;
        } catch {
          chapters = await chaptersOf(mangaSlug);
        }
      }

      const payload: ReaderPayload = {
        title: parsed.title || mangaSlug,
        mangaSlug,
        chapterSlug: candidate,
        chapterLabel:
          parsed.chapterLabel ||
          cleanText(candidate.replace(/^.*?-chapter-/, "Chapter ")) ||
          candidate,
        pages: parsed.pages,
        prev: parsed.prev ? slugFromReaderHref(parsed.prev) || null : null,
        next: parsed.next ? slugFromReaderHref(parsed.next) || null : null,
        cover,
        chapters,
      };

      cacheSet(key, payload);
      return payload;
    } catch {
      /* try the next candidate */
    }
  }

  return null;
}
