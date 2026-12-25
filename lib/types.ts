export interface TrendingManga {
  title: string;
  slug: string;
  cover: string;
  latestChapter: string;
  lastUpdated: string;
  rating: number | null;
}

export interface MangaCard {
  title: string;
  slug: string;
  cover: string;
  description: string;
  rating: number | null;
  weeklyViews: number | null;
  monthlyViews: number | null;
  badge: string | null;
}

export interface BrowseResult {
  items: MangaCard[];
  page: number;
  totalPages: number;
  totalResults: number;
}

export interface ChapterLink {
  title: string;
  slug: string;
  url: string;
  /** human readable "8 months, 3 weeks" */
  releasedAgo: string;
  /** ISO-ish date string taken from <time datetime="..."> when present */
  releasedAt: string;
}

export interface MangaDetail {
  title: string;
  altTitles: string[];
  slug: string;
  cover: string;
  author: string;
  description: string;
  genres: string[];
  status: string;
  latestChapter: string;
  views: string;
  bookmarks: string;
  lastUpdate: string;
  rating: number | null;
  ratingVotes: number | null;
  chapters: ChapterLink[];
}

export interface ReaderPayload {
  title: string;
  mangaSlug: string;
  chapterSlug: string;
  chapterLabel: string;
  pages: string[];
  prev: string | null;
  next: string | null;
  /** cover url, used to seed the local "continue reading" history */
  cover: string;
  /** full chapter list of the series, newest first, so the reader can jump around */
  chapters: ChapterLink[];
}

export interface HomePayload {
  trending: {
    day: TrendingManga[];
    week: TrendingManga[];
    month: TrendingManga[];
  };
  latest: MangaCard[];
  newest: MangaCard[];
}
