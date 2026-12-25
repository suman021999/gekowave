import Link from "next/link";
import type { MangaCard as MangaCardType } from "@/lib/types";
import { CoverImage } from "./CoverImage";
import { Star, formatViews } from "./Star";

export function MangaCard({
  item,
  priority = false,
  showDescription = false,
}: {
  item: MangaCardType;
  priority?: boolean;
  showDescription?: boolean;
}) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-surface transition duration-300 hover:-translate-y-1 hover:border-brand-500/50 hover:shadow-card">
      <Link href={`/manga/${item.slug}`} className="relative block aspect-[288/412] overflow-hidden">
        <CoverImage
          src={item.cover}
          alt={item.title}
          eager={priority}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.06]"
        />
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/85 via-transparent to-transparent" />

        {item.badge ? (
          <span className="tag-accent absolute left-2 top-2">{item.badge}</span>
        ) : null}

        <span className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-2">
          <Star value={item.rating} />
          {item.weeklyViews ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-200">
              <svg viewBox="0 0 24 24" className="h-3 w-3 text-accent" fill="currentColor">
                <path d="M12 2c1 4 5 5 5 9a5 5 0 1 1-10 0c0-2 1-3 2-4 0 1 .5 2 1.5 2C11 7 10.5 4.5 12 2Z" />
              </svg>
              {formatViews(item.weeklyViews)}
            </span>
          ) : null}
        </span>
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <h3 className="line-clamp-2 text-[13px] font-bold leading-snug text-fg">
          <Link href={`/manga/${item.slug}`} className="hover:text-brand-300">
            {item.title}
          </Link>
        </h3>
        {showDescription && item.description ? (
          <p className="line-clamp-2 text-[11px] leading-relaxed text-fg-faint">
            {item.description}
          </p>
        ) : null}
      </div>
    </article>
  );
}
