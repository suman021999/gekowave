import * as cheerio from "cheerio";
import type { ChapterLink, MangaCard, MangaDetail, TrendingManga } from "./types";
import {
  absCover,
  cleanText,
  num,
  slugFromMangaHref,
  slugFromReaderHref,
} from "./geko";

/* ------------------------------------------------------------------ *
 * /browse-comics/data/  ->  { results_html, total_results, page, num_pages }
 * ------------------------------------------------------------------ */
export function parseBrowseHtml(resultsHtml: string): MangaCard[] {
  const $ = cheerio.load(resultsHtml);
  const items: MangaCard[] = [];

  $("article.comic-card").each((_, el) => {
    const card = $(el);
    const href =
      card.find(".comic-card__title a").attr("href") ??
      card.find(".comic-card__cover a").attr("href") ??
      "";
    if (!href) return;

    const title =
      cleanText(card.find(".comic-card__title").text()) ||
      cleanText(card.find("img").attr("alt"));

    const cover =
      card.find(".comic-card__cover img").attr("data-src") ??
      card.find(".comic-card__cover img").attr("src") ??
      "";

    const ratingText = card.find(".comic-card__stat--rating").text();
    const badge = cleanText(card.find(".comic-card__badge").text()) || null;

    items.push({
      title,
      slug: slugFromMangaHref(href),
      cover: absCover(cover),
      description: cleanText(card.find(".comic-card__description").text()),
      rating: num(ratingText),
      weeklyViews: num(card.find(".stat-weekly").first().text()),
      monthlyViews: num(card.find(".stat-monthly").first().text()),
      badge,
    });
  });

  return items;
}

/* ------------------------------------------------------------------ *
 * /api/most-viewed/?period=1d|1w|1m  ->  { manga: [...] }
 * ------------------------------------------------------------------ */
export function parseMostViewed(payload: unknown): TrendingManga[] {
  const raw = (payload as { manga?: unknown[] })?.manga;
  if (!Array.isArray(raw)) return [];

  return raw
    .map((entry) => {
      const m = entry as Record<string, unknown>;
      const slug = typeof m.slug === "string" ? m.slug : "";
      if (!slug) return null;
      return {
        title: cleanText(String(m.name ?? "")),
        slug,
        cover: absCover(typeof m.cover_url === "string" ? m.cover_url : ""),
        latestChapter: cleanText(String(m.latest_chapter ?? "")),
        lastUpdated: cleanText(String(m.last_updated ?? "")),
        rating: typeof m.rating === "number" ? Number(m.rating.toFixed(2)) : null,
      } satisfies TrendingManga;
    })
    .filter((x): x is TrendingManga => x !== null);
}

/* ------------------------------------------------------------------ *
 * /browse-comics/  -> genre chips
 * ------------------------------------------------------------------ */
export function parseGenres(html: string): { value: string; label: string }[] {
  const $ = cheerio.load(html);
  const out: { value: string; label: string }[] = [];
  const seen = new Set<string>();

  $('.chip[data-group="include_genres"]').each((_, el) => {
    const value = $(el).attr("data-value")?.trim();
    if (!value) return;
    const label = cleanText($(el).text()) || value;
    if (seen.has(value)) return;
    seen.add(value);
    out.push({ value, label });
  });

  return out;
}

/**
 * The upstream synopsis starts with a fixed paragraph of boilerplate
 * ("X is a Manga/Manhwa/Manhua in english language … The Summary is") before
 * the actual blurb. Drop it.
 */
export function cleanDescription(raw: string): string {
  if (!raw) return "";
  const marker = raw.search(/The Summary is/i);
  if (marker !== -1) {
    const rest = raw.slice(marker).replace(/^The Summary is\s*/i, "");
    if (rest.trim()) return rest.trim();
  }
  return raw;
}

/**
 * Upstream stores authors as `"Name One , Name Two ,"` — trailing separators and
 * all. Normalise that without touching commas *inside* a name.
 */
export function cleanAuthor(raw: string): string {
  if (!raw) return "";
  return raw
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part && part.toLowerCase() !== "updating")
    .join(", ");
}

/* ------------------------------------------------------------------ *
 * /manga/<slug>/all-chapters/  -> full chapter list
 * /manga/<slug>/               -> first page of the same list (fallback)
 * ------------------------------------------------------------------ */
export function parseChapterList(html: string): ChapterLink[] {
  const $ = cheerio.load(html);
  const out: ChapterLink[] = [];
  const seen = new Set<string>();

  $("ul.chapter-list li").each((_, el) => {
    const li = $(el);
    const a = li.find("a").first();
    const href = a.attr("href") ?? "";
    const slug = slugFromReaderHref(href);
    if (!slug || seen.has(slug)) return;
    seen.add(slug);

    const numberEl = li.find(".chapter-number").first();
    let title = "";
    if (numberEl.length) {
      const stats = numberEl.find(".chapter-stats").text();
      title = cleanText(numberEl.text().replace(stats, ""));
    }
    title = title || cleanText(li.find(".chapter-title").text()) || slug;

    const time = li.find("time");
    out.push({
      title,
      slug,
      url: href,
      releasedAgo: cleanText(
        li.find(".chapter-stats").text() || li.find(".chapter-update").text()
      ),
      releasedAt: time.attr("datetime") ?? "",
    });
  });

  return out;
}

/* ------------------------------------------------------------------ *
 * /manga/<slug>/  -> detail
 * ------------------------------------------------------------------ */
export function parseMangaDetail(html: string, slug: string): MangaDetail {
  const $ = cheerio.load(html);

  const title =
    cleanText($(".novel-title").first().text()) ||
    cleanText($('meta[property="og:title"]').attr("content")) ||
    cleanText($("title").text());

  const altRaw = cleanText($(".alternative-title").first().text());
  const altTitles = altRaw
    ? altRaw
        .split(",")
        .map((t) => t.trim())
        .filter((t) => t && t.toLowerCase() !== "updating")
    : [];

  const coverEl = $(".fixed-img .cover img, figure.cover img").first();
  const cover = absCover(coverEl.attr("data-src") ?? coverEl.attr("src"));

  const author = cleanAuthor(
    cleanText(
      $('[itemprop="author"]').first().text() || $(".author .property-item").first().text()
    )
  );

  const description = cleanDescription(
    $("p.description")
      .first()
      .text()
      .replace(/\r/g, "")
      .replace(/[ \t]+/g, " ")
      .replace(/ ?\n ?/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim()
  );

  const genres: string[] = [];
  $(".categories a.property-item, .categories li a").each((_, el) => {
    const g = cleanText($(el).text());
    if (g && !genres.includes(g)) genres.push(g);
  });

  const stats: Record<string, string> = {};
  $(".header-stats span:has(> small)").each((_, el) => {
    const node = $(el);
    const label = cleanText(node.children("small").first().text()).toLowerCase();
    if (!label) return;
    // the <strong> also contains a Material Icons span whose text ("book",
    // "bookmark"...) must not end up in the value
    const strong = node.children("strong").first().clone();
    strong.find("i, .material-icons").remove();
    const value = cleanText(strong.text());
    if (!(label in stats)) stats[label] = value;
  });

  const status =
    cleanText($(".header-stats strong.ongoing, .header-stats strong.completed").text()) ||
    stats["status"] ||
    "";

  const ratingText = $(".rating-star strong").first().text() ?? "";
  const ratingMatch = ratingText.match(/([\d.]+)\s*\((\d+)\)/);

  return {
    title,
    altTitles,
    slug,
    cover,
    author,
    description,
    genres,
    status,
    latestChapter: stats["chapters"] ?? "",
    views: stats["views"] ?? "",
    bookmarks: stats["bookmarked"] ?? "",
    lastUpdate: cleanText($(".updinfo strong").first().text()),
    rating: ratingMatch ? Number(ratingMatch[1]) : null,
    ratingVotes: ratingMatch ? Number(ratingMatch[2]) : null,
    chapters: parseChapterList(html),
  };
}

/* ------------------------------------------------------------------ *
 * /reader/en/<chapter-slug>/  -> pages + prev/next
 * ------------------------------------------------------------------ */
export function parseReader(html: string): {
  title: string;
  mangaHref: string;
  pages: string[];
  prev: string | null;
  next: string | null;
  chapterLabel: string;
} {
  const $ = cheerio.load(html);

  // page images are `<img id="image-1" src="...">` inside #chapter-reader
  const pages: string[] = [];
  $("#chapter-reader img[id^='image-']").each((_, el) => {
    const src = $(el).attr("data-src") ?? $(el).attr("src");
    if (src && /^https?:/i.test(src)) pages.push(src);
  });

  // Fallback: any content-cdn image inside the reader container.
  if (pages.length === 0) {
    $("#chapter-reader img").each((_, el) => {
      const src = $(el).attr("src") ?? "";
      if (/\/(fastcdn|chapter)\/.*\d\.(jpe?g|png|webp|gif)/i.test(src)) pages.push(src);
    });
  }

  const mangaHref = $("h1 a").first().attr("href") ?? "";
  const title =
    cleanText($("h1 a").first().text()) || cleanText($("h1").first().text());

  const linkFor = (cls: string) => {
    const a = $(`a.${cls}`).first();
    if (!a.length) return null;
    const href = a.attr("href") ?? "";
    const disabled =
      (a.attr("class") ?? "").includes("isDisabled") || href === "#" || href === "";
    return disabled ? null : href;
  };

  const labelMatch = html.match(
    /<option value="[^"]*" selected[^>]*>\s*Chapter:\s*([^<]+)</i
  );

  return {
    title,
    mangaHref,
    pages,
    prev: linkFor("prevchap"),
    next: linkFor("nextchap"),
    chapterLabel: labelMatch ? cleanText(labelMatch[1]) : "",
  };
}
