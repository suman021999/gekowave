/**
 * Parser tests against real HTML/JSON captured from mgeko.cc
 * (see lib/__fixtures__). These are the functions that break first when the
 * upstream site changes its markup, so they are the ones worth pinning down.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import {
  cleanAuthor,
  cleanDescription,
  parseBrowseHtml,
  parseChapterList,
  parseGenres,
  parseMangaDetail,
  parseMostViewed,
  parseReader,
} from "./parse";
import { absCover, decodeEntities, slugFromMangaHref, slugFromReaderHref } from "./geko";

const here = dirname(fileURLToPath(import.meta.url));
const fixture = (name: string) => readFileSync(join(here, "__fixtures__", name), "utf8");

/* ------------------------------ helpers ------------------------------ */

test("absCover turns relative cover paths into CDN urls", () => {
  assert.equal(
    absCover("/media/manga_covers/a.jpg"),
    "https://imgsrv5.com/avatar/288x412/media/manga_covers/a.jpg"
  );
  assert.equal(absCover("https://imgsrv5.com/x.jpg"), "https://imgsrv5.com/x.jpg");
  assert.equal(absCover(""), "");
  assert.equal(absCover(null), "");
});

test("decodeEntities handles the entities mgeko emits", () => {
  assert.equal(decodeEntities("The Berserker&#x27;s Second Playthrough"), "The Berserker's Second Playthrough");
  assert.equal(decodeEntities("A &amp; B"), "A & B");
  assert.equal(decodeEntities("&#8230;"), "…");
  assert.equal(decodeEntities("caf&#233;"), "café");
});

test("slug helpers extract the slug from upstream hrefs", () => {
  assert.equal(slugFromMangaHref("/manga/sl-ragnorak/"), "sl-ragnorak");
  assert.equal(slugFromReaderHref("/reader/en/sl-ragnorak-chapter-68-eng-li/"), "sl-ragnorak-chapter-68-eng-li");
});

/* --------------------------- browse cards --------------------------- */

test("parseBrowseHtml extracts cards with covers, ratings and views", () => {
  const payload = JSON.parse(fixture("browse-data.json")) as { results_html: string };
  const items = parseBrowseHtml(payload.results_html);

  assert.ok(items.length > 0, "expected at least one card");
  for (const item of items) {
    assert.ok(item.title.length > 0, "card needs a title");
    assert.ok(item.slug.length > 0, "card needs a slug");
    assert.ok(item.cover.startsWith("https://"), `cover must be absolute: ${item.cover}`);
  }

  const withViews = items.find((i) => i.weeklyViews !== null);
  assert.ok(withViews, "expected at least one card with view counts");
  assert.ok((withViews!.weeklyViews as number) > 0);
});

test("parseBrowseHtml decodes HTML entities in titles", () => {
  const payload = JSON.parse(fixture("browse-data.json")) as { results_html: string };
  const items = parseBrowseHtml(payload.results_html);
  for (const item of items) {
    assert.ok(!/&#|&amp;|&quot;/.test(item.title), `undecoded entity in "${item.title}"`);
  }
});

test("parseBrowseHtml returns [] for markup without cards", () => {
  assert.deepEqual(parseBrowseHtml("<div>nothing here</div>"), []);
});

/* ------------------------------ genres ------------------------------ */

test("parseGenres reads the genre chips off the browse page", () => {
  const genres = parseGenres(fixture("browse-page.html"));
  assert.ok(genres.length >= 20, `expected a full genre list, got ${genres.length}`);
  const values = genres.map((g) => g.value);
  assert.ok(values.includes("Action"));
  assert.ok(values.includes("Manhwa"));
  assert.equal(new Set(values).size, values.length, "genres must be unique");
});

/* --------------------------- chapter lists --------------------------- */

test("parseChapterList reads the whole all-chapters page", () => {
  const chapters = parseChapterList(fixture("all-chapters.html"));
  assert.ok(chapters.length > 50, `expected the full list, got ${chapters.length}`);

  const first = chapters[0];
  assert.equal(first.slug, "sl-ragnorak-chapter-68-eng-li");
  assert.equal(first.title, "68-eng-li");
  assert.equal(first.url, "/reader/en/sl-ragnorak-chapter-68-eng-li/");
  assert.ok(first.releasedAgo.length > 0, "expected a relative release time");

  const slugs = chapters.map((c) => c.slug);
  assert.equal(new Set(slugs).size, slugs.length, "chapter slugs must be unique");
});

/* --------------------------- series detail --------------------------- */

test("parseMangaDetail extracts title, author, stats, genres and description", () => {
  const detail = parseMangaDetail(fixture("manga-detail.html"), "magic-emperor-mg1");

  assert.equal(detail.title, "Magic Emperor");
  assert.ok(detail.altTitles.length > 3, "expected alternative titles");
  assert.ok(detail.altTitles.includes("Carp Reborn"));
  assert.equal(detail.author, "Nightingale (Original) + No Two Comics");
  assert.ok(detail.cover.startsWith("https://imgsrv5.com/"), detail.cover);
  assert.equal(detail.status, "Ongoing");
  assert.equal(detail.latestChapter, "914-eng-li");
  assert.equal(detail.views, "45 M");
  assert.equal(detail.bookmarks, "14 K");
  // values as captured in the fixture: <strong>4.3<span> (478)</span></strong>
  assert.equal(detail.rating, 4.3);
  assert.equal(detail.ratingVotes, 478);
  assert.deepEqual(detail.genres, ["Action", "Adventure", "Fantasy", "Martial arts", "Supernatural"]);
  assert.ok(detail.description.length > 100, "expected a real synopsis");
  assert.ok(!/<[a-z]+>/i.test(detail.description), "description must be free of markup");
  assert.ok(
    !detail.description.startsWith("Magic Emperor is a Manga/Manhwa/Manhua"),
    "the upstream boilerplate intro must be stripped"
  );
  assert.ok(
    !detail.description.includes("mgeko.cc"),
    "the synopsis must not mention the source site"
  );
});

test("cleanAuthor normalises upstream author strings", () => {
  assert.equal(cleanAuthor("Nightingale (Original) + No Two Comics ,"), "Nightingale (Original) + No Two Comics");
  assert.equal(cleanAuthor("A , B ,"), "A, B");
  assert.equal(cleanAuthor("updating"), "");
  assert.equal(cleanAuthor(""), "");
});

test("cleanDescription drops the boilerplate intro", () => {
  assert.equal(
    cleanDescription("Foo is a Manga/Manhwa/Manhua in english language, Action series. The Summary is\n\nReal blurb here."),
    "Real blurb here."
  );
  assert.equal(cleanDescription("Just a blurb."), "Just a blurb.");
});

test("parseMangaDetail returns an empty title for junk input", () => {
  assert.equal(parseMangaDetail("<html><body>404</body></html>", "nope").title, "");
});

/* ------------------------------ reader ------------------------------ */

test("parseReader collects every page image and the prev link", () => {
  const reader = parseReader(fixture("reader.html"));

  assert.equal(reader.pages.length, 20, "chapter 68 has 20 pages");
  assert.ok(reader.pages.every((p) => p.startsWith("https://imgsrv5.com/")));
  assert.ok(
    !reader.pages.some((p) => p.includes("credits-mgeko")),
    "the credits image must not be treated as a page"
  );
  assert.equal(reader.title, "Solo Leveling: Ragnarok");
  assert.equal(reader.mangaHref, "/manga/sl-ragnorak/");
  assert.equal(reader.prev, "/reader/en/sl-ragnorak-chapter-67-eng-li/");
  assert.equal(reader.next, null, "chapter 68 is the newest, so next is disabled");
});

/* ----------------------------- trending ----------------------------- */

test("parseMostViewed normalises the /api/most-viewed payload", () => {
  const items = parseMostViewed(JSON.parse(fixture("most-viewed.json")));
  assert.ok(items.length > 5, `expected a trending list, got ${items.length}`);

  const first = items[0];
  assert.ok(first.title.length > 0);
  assert.ok(first.slug.length > 0);
  assert.ok(first.cover.startsWith("https://imgsrv5.com/avatar/"), first.cover);
  assert.ok(first.rating === null || (first.rating >= 0 && first.rating <= 5));
});

test("parseMostViewed tolerates a missing/odd payload", () => {
  assert.deepEqual(parseMostViewed(null), []);
  assert.deepEqual(parseMostViewed({}), []);
  assert.deepEqual(parseMostViewed({ manga: [{ slug: "" }] }), []);
});
