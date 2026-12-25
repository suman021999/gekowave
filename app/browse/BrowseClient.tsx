"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useBrowse, useGenres, swrConfig } from "@/lib/api";
import { SWRConfig } from "swr";
import { MangaCard } from "@/components/MangaCard";
import { GridSkeleton } from "@/components/Skeleton";

const TYPES = [
  { value: "", label: "All" },
  { value: "manhwa", label: "Manhwa" },
  { value: "manga", label: "Manga" },
  { value: "manhua", label: "Manhua" },
  { value: "webtoon", label: "Webtoon" },
];

const STATUS = [
  { value: "", label: "Any status" },
  { value: "ongoing", label: "Ongoing" },
  { value: "completed", label: "Completed" },
  { value: "hiatus", label: "Hiatus" },
];

const SORTS = [
  { value: "latest", label: "Latest update" },
  { value: "recently_added", label: "Recently added" },
  { value: "popular_daily", label: "Popular today" },
  { value: "popular_weekly", label: "Popular this week" },
  { value: "popular_monthly", label: "Popular this month" },
  { value: "popular_all_time", label: "Popular all time" },
  { value: "rating", label: "Top rated" },
  { value: "az", label: "Title A–Z" },
  { value: "za", label: "Title Z–A" },
];

export function BrowseClient() {
  const router = useRouter();
  const params = useSearchParams();

  const q = params.get("q") ?? "";
  const type = params.get("type") ?? "";
  const status = params.get("status") ?? "";
  const sort = params.get("sort") ?? "latest";
  const page = Number(params.get("page") ?? 1) || 1;
  const genres = useMemo(
    () => (params.get("genres") ?? "").split(",").filter(Boolean),
    [params]
  );

  const [searchInput, setSearchInput] = useState(q);
  const [showGenres, setShowGenres] = useState(false);

  useEffect(() => setSearchInput(q), [q]);

  const patch = useCallback(
    (updates: Record<string, string | number | undefined>, resetPage = true) => {
      const next = new URLSearchParams(params.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value === undefined || value === "" || value === 0) next.delete(key);
        else next.set(key, String(value));
      }
      if (resetPage) next.delete("page");
      router.push(`/browse?${next.toString()}`, { scroll: true });
    },
    [params, router]
  );

  const { data, error, isLoading } = useBrowse({
    q: q || undefined,
    type: type || undefined,
    status: status || undefined,
    sort,
    genres: genres.join(",") || undefined,
    page,
  });

  const { data: genreData } = useGenres();
  const allGenres = genreData?.genres ?? [];

  const toggleGenre = (value: string) => {
    const next = genres.includes(value)
      ? genres.filter((g) => g !== value)
      : [...genres, value];
    patch({ genres: next.join(",") });
  };

  const clearAll = () => router.push("/browse", { scroll: true });

  const totalPages = data?.totalPages ?? 1;
  const items = data?.items ?? [];

  return (
    <SWRConfig value={swrConfig}>
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        {/* ---------------- filters ---------------- */}
        <aside className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              patch({ q: searchInput.trim() });
            }}
            className="surface p-4"
          >
            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-fg-faint">
              Search
            </label>
            <div className="flex gap-2">
              <input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Title, author…"
                className="field"
              />
              <button type="submit" className="btn-primary shrink-0 px-3">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          </form>

          <div className="surface p-4">
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-fg-faint">Type</p>
            <div className="flex flex-wrap gap-2">
              {TYPES.map((t) => (
                <button
                  key={t.value}
                  onClick={() => patch({ type: t.value })}
                  className={`chip ${type === t.value ? "chip-active" : ""}`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="surface space-y-3 p-4">
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-fg-faint">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => patch({ status: e.target.value })}
                className="field"
              >
                {STATUS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-fg-faint">
                Sort by
              </label>
              <select
                value={sort}
                onChange={(e) => patch({ sort: e.target.value })}
                className="field"
              >
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="surface p-4">
            <button
              onClick={() => setShowGenres((v) => !v)}
              className="flex w-full items-center justify-between text-xs font-bold uppercase tracking-wider text-fg-faint"
            >
              Genres
              {genres.length ? (
                <span className="rounded-full bg-brand-500/25 px-2 py-0.5 text-[10px] text-brand-200">
                  {genres.length}
                </span>
              ) : (
                <span className="text-fg-faint">{showGenres ? "−" : "+"}</span>
              )}
            </button>
            <p className="mt-1.5 text-[10px] leading-relaxed text-fg-faint">
              Picking several genres matches <span className="text-fg-muted">any</span> of them.
            </p>

            {(showGenres || genres.length > 0) && (
              <div className="mt-3 flex flex-wrap gap-2">
                {allGenres.map((g) => (
                  <button
                    key={g.value}
                    onClick={() => toggleGenre(g.value)}
                    className={`chip ${genres.includes(g.value) ? "chip-active" : ""}`}
                  >
                    {g.label}
                  </button>
                ))}
                {allGenres.length === 0 ? (
                  <span className="text-xs text-fg-faint">Loading genres…</span>
                ) : null}
              </div>
            )}
          </div>

          {(q || type || status || genres.length > 0 || sort !== "latest") && (
            <button onClick={clearAll} className="btn-ghost w-full">
              Reset filters
            </button>
          )}
        </aside>

        {/* ---------------- results ---------------- */}
        <section>
          <div className="mb-4 flex flex-wrap items-center gap-3 text-sm text-fg-muted">
            <span>
              {isLoading ? (
                "Loading…"
              ) : (
                <>
                  <strong className="text-fg">{data?.totalResults ?? 0}</strong> series found
                </>
              )}
            </span>
            {q ? <span className="tag">“{q}”</span> : null}
            {genres.map((g) => (
              <button
                key={g}
                onClick={() => toggleGenre(g)}
                className="rounded-full border border-brand-500/40 bg-brand-500/15 px-2.5 py-1 text-xs text-brand-300"
              >
                {g} ✕
              </button>
            ))}
          </div>

          {error ? (
            <div className="surface p-8 text-center">
              <p className="text-sm font-semibold text-rose-500 dark:text-rose-300">
                {(error as Error).message || "Could not load the catalogue"}
              </p>
              <p className="mt-2 text-xs text-fg-faint">
                The upstream source may be rate-limiting or temporarily offline. Try again in a
                moment.
              </p>
              <button onClick={() => router.refresh()} className="btn-ghost mt-4">
                Retry
              </button>
            </div>
          ) : isLoading ? (
            <GridSkeleton count={18} />
          ) : items.length === 0 ? (
            <div className="surface p-12 text-center">
              <p className="text-4xl">🫥</p>
              <p className="mt-3 font-semibold text-fg">Nothing matched those filters</p>
              <p className="mt-1 text-sm text-fg-faint">
                Try removing a genre or clearing the search.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
              {items.map((item, i) => (
                <MangaCard key={item.slug} item={item} priority={i < 6} showDescription />
              ))}
            </div>
          )}

          {totalPages > 1 && !isLoading ? (
            <nav className="mt-8 flex flex-wrap items-center justify-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => patch({ page: page - 1 }, false)}
                className="btn-ghost"
              >
                ← Prev
              </button>

              {pageNumbers(page, totalPages).map((n, i) =>
                n === 0 ? (
                  <span key={`gap-${i}`} className="px-1 text-fg-faint">
                    …
                  </span>
                ) : (
                  <button
                    key={n}
                    onClick={() => patch({ page: n }, false)}
                    className={`btn ${n === page ? "btn-primary" : "btn-ghost"}`}
                  >
                    {n}
                  </button>
                )
              )}

              <button
                disabled={page >= totalPages}
                onClick={() => patch({ page: page + 1 }, false)}
                className="btn-ghost"
              >
                Next →
              </button>
            </nav>
          ) : null}
        </section>
      </div>
    </SWRConfig>
  );
}

function pageNumbers(current: number, total: number): number[] {
  const out: number[] = [];
  const window = 1;
  for (let n = 1; n <= total; n++) {
    if (n === 1 || n === total || (n >= current - window && n <= current + window)) out.push(n);
    else if (out[out.length - 1] !== 0) out.push(0);
  }
  return out.slice(0, 12);
}
