# GekoWave 🦎

A manhwa / manga / manhua **reader** built with **Next.js (App Router) + TypeScript + Tailwind CSS**.

No chat. No admin panel. No database. No accounts.
The app fetches everything on demand from **[mgeko.cc](https://www.mgeko.cc/)** and renders it.

---

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

Other scripts:

| Script | What it does |
| --- | --- |
| `npm run dev` | dev server on `0.0.0.0:3000` |
| `npm run build` / `npm start` | production build + server |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | unit tests for the parsers + helpers (Node test runner) |
| `npm run smoke` | end-to-end checks against a **running** server (needs network) |
| `npm run verify` | typecheck + unit tests |

> ⚠️ Don't run `npm run build` while `npm run dev` is running — both write to
> `.next/` and the dev server will start throwing `MODULE_NOT_FOUND`. Stop the
> dev server first (or `rm -rf .next` after).

---

## How the data works

mgeko.cc has no public documented API, so `lib/service.ts` calls the same
endpoints the site's own front-end uses and normalises the response into clean
JSON. Everything happens **server side**; the browser only ever talks to our own
`/api/*` routes.

| Our route | Upstream | Notes |
| --- | --- | --- |
| `GET /api/home` | `/api/most-viewed/?period=1d\|1w\|1m` + `/browse-comics/data/` | trending + latest + newest |
| `GET /api/trending?period=` | `/api/most-viewed/` | returns real JSON upstream |
| `GET /api/browse?q=&type=&status=&sort=&genres=&page=` | `/browse-comics/data/` | returns `{results_html, total_results, page, num_pages}` — we parse the HTML fragment with cheerio |
| `GET /api/genres` | `/browse-comics/` | scrapes the genre chips |
| `GET /api/manga/[slug]` | `/manga/[slug]/` (+ `/all-chapters/`) | series detail + full chapter list |
| `GET /api/manga/[slug]/chapter/[chapter]` | `/reader/en/[chapter]/` | page image urls, prev/next, chapter list |
| `GET /api/image-proxy?url=` | source CDN | optional relay, allow-listed hosts only |

Notes worth knowing:

* **Upstream quirks handled in `lib/parse.ts`** — HTML entities in titles
  (`The Berserker&#x27;s…`), a Material-Icons glyph leaking into the stat block
  (`book 914-eng-li`), author strings stored as `"Name ,"`, and a boilerplate
  paragraph prepended to every synopsis. All of these are pinned by unit tests
  against captured fixtures in `lib/__fixtures/`.
* **Multiple genres are a UNION.** `genres=Action,Romance` means *Action **or**
  Romance* — that is upstream's own behaviour, not a bug here.
* **Chapter slugs drift.** mgeko renamed some series, so the reader route tries
  the current slug first and then the raw one.
* **In-process cache** — `lib/geko.ts` keeps results for 5 minutes so a burst of
  client requests does not hammer the source. Nothing is written to disk.

### Optional environment variables

```bash
MGEKO_BASE_URL=https://www.mgeko.cc   # point at a mirror if the main domain is down
MGEKO_UA="Mozilla/5.0 …"              # override the outgoing User-Agent
```

---

## Pages

| Route | Screen |
| --- | --- |
| `/` | Hero, trending rail (today / week / month), latest updates, newly added, continue reading |
| `/browse` | Catalogue with search, type, status, genre and sort filters + pagination (state lives in the URL) |
| `/manga/[slug]` | Series page: cover, stats, synopsis, genres, searchable chapter list |
| `/manga/[slug]/read/[chapter]` | Reader |
| `/library` | Local bookmarks + reading history |
| `/about` | What the app is, how it's built, where the data comes from |
| `/contact` | Contact form (mailto hand-off — no backend to post to) |
| `/privacy` | Privacy policy |
| `/terms` | Terms & conditions |

The four info/legal pages are static (`○` in the build output), share the
`components/StaticPage.tsx` shell, and are linked from the footer.

### Reader

* **Webtoon** (continuous vertical strip, adjustable width, optional page gap, auto-scroll)
* **Paged** and **Double page** modes
* Keyboard: `←` `→` `space` `PageUp` `PageDown`
* Chapter jump menu, prev/next, progress bar, auto-hiding chrome
* Images hot-link straight from the source CDN; if a browser blocks that, the
  component transparently retries through `/api/image-proxy`

### Library

Bookmarks and reading progress are stored in `localStorage`
(`gekowave:bookmarks:v1`, `gekowave:history:v1`). There is no server-side state —
clearing site data resets it.

---

## Theming

Three-way toggle in the header — **Light / Dark / Auto** (Auto follows the OS and
re-applies live if the OS preference changes). The choice is stored in
`localStorage["gekowave:theme:v1"]`.

How it works:

* Colours are **design tokens** — CSS variables defined twice in
  `app/globals.css` (`:root` = light, `.dark` = dark) and exposed to Tailwind in
  `tailwind.config.ts` as `bg` / `surface` / `surface2` / `line` / `fg` /
  `fg-muted` / `fg-faint` / `hover` / `brand-*`. They are written as
  space-separated channels so opacity modifiers (`border-line/60`) still work.
* Components only ever use those tokens (`.surface`, `.chip`, `.btn-ghost`,
  `.field`, `.tag`, …), so a theme is one variable swap — no `dark:` variants
  scattered through the markup.
* `lib/themeScript.ts` inlines a tiny script in `<head>` that reads
  `localStorage` and flips the `dark` class on `<html>` **before first paint**,
  so there is no flash of the wrong palette. The server renders `class="dark"`
  as the default and `<html suppressHydrationWarning>` keeps React quiet about it.
* `lib/theme-core.ts` holds the pure decision rules (`normaliseMode`,
  `resolveTheme`) shared by the hook and the inline script, and is covered by
  unit tests.

The reader is the one deliberate exception: it renders its own `dark` scope so
the reading chrome stays dark in either site theme, and instead offers a
**Backdrop** control (Dark / White / Sepia) for the page gutter.

Static dark values (`ink-950` etc.) are still used for text and scrims that sit
on top of cover artwork — those need contrast in both themes.

---

## Project layout

```
app/
  page.tsx                    home (server component)
  browse/                     catalogue + filter UI
  manga/[slug]/               series page
  manga/[slug]/read/[chapter] reader
  library/                    local library
  api/                        thin route handlers (fetch upstream -> JSON)
components/                   cards, header, cover image, skeletons, rails, theme toggle
lib/
  geko.ts                     upstream HTTP + tiny cache + text helpers
  parse.ts                    all HTML/JSON parsing (cheerio)
  service.ts                  the only module that talks to mgeko.cc
  types.ts                    shared types
  format.ts                   chapter label prettifier
  theme-core.ts               pure light/dark/auto rules (unit tested)
  theme.ts                    useTheme() hook — reads, applies and persists
  themeScript.ts              pre-paint inline script (no flash of wrong theme)
  api.ts                      client-side SWR hooks
  storage.ts                  localStorage bookmarks/history hooks
  __fixtures__/               captured upstream responses used by the tests
scripts/smoke.mjs             end-to-end checks against a running server
```

---

## Legal

GekoWave hosts nothing. All artwork and translations belong to their authors and
publishers — support the official releases whenever you can. This project is a
learning/demo front-end; respect the source site's terms and don't hammer it.
