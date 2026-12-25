/**
 * mgeko chapter slugs look like:
 *   the-ultimate-shut-in-chapter-99-eng-li
 *   sl-ragnorak-chapter-0-spoiler-eng-li
 *   some-series-prologue-eng-li
 * and the on-page chapter labels are the raw tail ("99-eng-li").
 * Turn those into something a human wants to read.
 */

const LANGUAGE_TOKENS = new Set([
  "eng",
  "li",
  "en",
  "english",
  "raw",
  "translated",
  "translation",
]);

function isLanguageToken(token: string): boolean {
  return LANGUAGE_TOKENS.has(String(token).toLowerCase());
}

function capitalise(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function prettyChapter(label: string, slug: string): string {
  const raw = (label || "").trim() || slug || "";
  let tail = raw;

  // prefer the chapter tail from the slug: it is the most reliable source and
  // stops full slugs like "series-chapter-14-eng-li" leaking through verbatim
  const fromSlug = String(slug || "").match(/-chapter-(.+)$/);
  if (fromSlug) {
    const candidate = fromSlug[1];
    const tailHasNoDigits = !/\d/.test(tail);
    const tailLooksLikeASlug = tail.includes("-chapter-");
    const tailIsOnlyLanguage = tail.split(/[-_\s]+/).filter(Boolean).every(isLanguageToken);
    if (tailHasNoDigits || tailLooksLikeASlug || tailIsOnlyLanguage) tail = candidate;
  }

  const parts = tail
    .split(/[-_\s]+/)
    .filter(Boolean)
    .filter((p) => !isLanguageToken(p));

  if (parts.length === 0) return raw;

  const head = parts[0];
  const rest = parts.slice(1).join(" ");

  if (/^\d+(\.\d+)?[a-z]?$/.test(head)) {
    return rest ? `Chapter ${head} — ${capitalise(rest)}` : `Chapter ${head}`;
  }

  return capitalise(parts.join(" "));
}
