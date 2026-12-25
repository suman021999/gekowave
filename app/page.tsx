import type { Metadata } from "next";
import Link from "next/link";
import { homePayload } from "@/lib/service";
import { MangaCard } from "@/components/MangaCard";
import { SectionHead } from "@/components/SectionHead";
import { TrendingRail } from "@/components/TrendingRail";
import { ContinueRail } from "@/components/ContinueRail";
import { CoverImage } from "@/components/CoverImage";

export const metadata: Metadata = {
  title: "Read manhwa, manga & manhua online",
};

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const home = await homePayload();
  const hero = home.trending.day[0] ?? home.latest[0];

  return (
    <div className="container-x space-y-14 py-8">
      <ContinueRail />

      {/* hero */}
      {hero ? (
        <section className="relative overflow-hidden rounded-3xl border border-line bg-surface">
          <div className="pointer-events-none absolute inset-0 opacity-30 dark:opacity-40">
            <CoverImage
              src={hero.cover}
              alt=""
              eager
              className="h-full w-full scale-110 object-cover blur-2xl"
            />
          </div>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-bg via-bg/90 to-bg/30" />

          <div className="relative flex flex-col gap-6 p-6 sm:p-10 md:flex-row md:items-center">
            <Link
              href={`/manga/${hero.slug}`}
              className="w-40 shrink-0 overflow-hidden rounded-2xl border border-line shadow-card transition hover:scale-[1.02] sm:w-48"
            >
              <CoverImage
                src={hero.cover}
                alt={hero.title}
                eager
                className="aspect-[288/412] w-full object-cover"
              />
            </Link>

            <div className="min-w-0">
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-500/40 bg-brand-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-brand-300">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                Most read today
              </span>

              <h1 className="mt-3 max-w-2xl text-2xl font-black leading-tight tracking-tight text-fg sm:text-4xl">
                <Link href={`/manga/${hero.slug}`} className="hover:text-brand-300">
                  {hero.title}
                </Link>
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-fg-muted">
                {hero.rating ? (
                  <span className="inline-flex items-center gap-1 font-bold text-amber-500 dark:text-amber-300">
                    ★ {hero.rating.toFixed(2)}
                  </span>
                ) : null}
                {hero.latestChapter ? <span>Latest: {hero.latestChapter}</span> : null}
                {hero.lastUpdated ? <span>Updated {hero.lastUpdated}</span> : null}
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link href={`/manga/${hero.slug}`} className="btn-primary">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  Start reading
                </Link>
                <Link href="/browse?sort=popular_daily" className="btn-ghost">
                  Explore the catalogue
                </Link>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <TrendingRail initial={home.trending.day} />

      {/* latest + newest side by side on large screens */}
      <div className="grid gap-12 lg:grid-cols-[1.6fr_1fr]">
        <section>
          <SectionHead
            title="Latest updates"
            subtitle="Fresh chapters, straight from the source"
            href="/browse?sort=latest"
            icon={
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" strokeLinejoin="round" />
              </svg>
            }
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {home.latest.slice(0, 8).map((item, i) => (
              <MangaCard key={item.slug} item={item} priority={i < 4} />
            ))}
          </div>
        </section>

        <section>
          <SectionHead
            title="Newly added"
            subtitle="Series that just landed"
            href="/browse?sort=recently_added"
            icon={
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 5v14M5 12h14" strokeLinecap="round" />
              </svg>
            }
          />
          <ul className="space-y-2">
            {home.newest.slice(0, 8).map((item, i) => (
              <li key={item.slug}>
                <Link
                  href={`/manga/${item.slug}`}
                  className="group flex items-center gap-3 rounded-xl border border-line bg-surface p-2 transition hover:border-brand-500/50 hover:bg-surface2"
                >
                  <span className="w-5 text-center text-sm font-black text-fg-faint">{i + 1}</span>
                  <CoverImage
                    src={item.cover}
                    alt={item.title}
                    className="h-16 w-11 shrink-0 rounded-md object-cover"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-fg group-hover:text-brand-300">
                      {item.title}
                    </span>
                    <span className="mt-1 block line-clamp-1 text-xs text-fg-faint">
                      {item.description || "New series"}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
