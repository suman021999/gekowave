import type { Metadata } from "next";
import Link from "next/link";
import { Section, StaticPage } from "@/components/StaticPage";

export const metadata: Metadata = {
  title: "About us",
  description:
    "What GekoWave is, how it is built, and where its data comes from.",
};

const UPDATED = "26 September 2026";

const STACK = [
  ["Next.js (App Router)", "pages, API route handlers, streaming"],
  ["TypeScript", "strict mode, end to end"],
  ["Tailwind CSS", "theme tokens for the light / dark palettes"],
  ["SWR", "client-side data fetching and caching"],
  ["cheerio", "server-side parsing of the upstream HTML"],
];

const FEATURES = [
  "Vertical webtoon scroll, plus paged and double-page reading modes",
  "Adjustable page width, page gap, auto-scroll and Dark / White / Sepia backdrops",
  "Live search in the header, and a catalogue browser with type, status, genre and sort filters",
  "Full chapter lists with in-page search and oldest / newest ordering",
  "A local library: bookmarks plus resume-where-you-left-off progress",
  "Light, dark and auto themes, remembered between visits",
  "No accounts, no comments, no ads, no pop-ups",
];

export default function AboutPage() {
  return (
    <StaticPage
      eyebrow="About"
      title="About GekoWave"
      updated={UPDATED}
      intro={
        <p>
          GekoWave is a small, fast reader for manhwa, manga and manhua. It exists because most
          reading sites bury the comic under advertising, pop-overs and account walls. This one
          does the opposite: it takes a third-party catalogue and gives it a clean, keyboard-driven
          reading interface — and nothing else.
        </p>
      }
    >
      <Section title="What it does">
        <ul>
          {FEATURES.map((feature) => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>
      </Section>

      <Section title="What it deliberately does not do">
        <ul>
          <li>
            <strong>No chat or comments.</strong> There is nothing to moderate and nothing to
            argue about.
          </li>
          <li>
            <strong>No admin panel and no database.</strong> There is no content to manage, so there
            is no backend state to protect.
          </li>
          <li>
            <strong>No accounts.</strong> Your library lives in your browser, which means it is
            private by construction — see the <Link href="/privacy">privacy policy</Link>.
          </li>
          <li>
            <strong>No hosting.</strong> Nothing is uploaded or stored here; pages are streamed from
            the source as you read them.
          </li>
        </ul>
      </Section>

      <Section title="Where the data comes from">
        <p>
          The upstream source,{" "}
          <a href="https://www.mgeko.cc/" target="_blank" rel="noreferrer noopener">
            mgeko.cc
          </a>
          , has no public documented API. GekoWave calls the same endpoints its own front-end uses
          — a JSON feed for trending titles, a paginated browse endpoint, the series page and the
          reader page — then normalises the responses into clean JSON through a thin set of API
          routes. The browser only ever talks to those routes.
        </p>
        <p>
          That means GekoWave inherits the source&apos;s catalogue and its quirks: renamed series,
          inconsistent chapter labels, the occasional missing cover. Where the upstream data is
          untidy, the app cleans it up rather than showing it raw — decoded entities in titles,
          trailing separators in author names, the boilerplate paragraph the source prepends to
          every synopsis.
        </p>
      </Section>

      <Section title="How it is built">
        <ul>
          {STACK.map(([name, role]) => (
            <li key={name}>
              <strong>{name}</strong> — {role}
            </li>
          ))}
        </ul>
        <p>
          Server components render the catalogue pages; the reader is a client component so it can
          track scroll position, keyboard input and reading modes. Colours are design tokens, so
          the light and dark themes are one variable swap rather than two stylesheets.
        </p>
      </Section>

      <Section title="Legal and credit">
        <p>
          GekoWave hosts no content. All artwork and translations belong to their authors, artists
          and publishers — support the official releases whenever you can. See the{" "}
          <Link href="/terms">terms &amp; conditions</Link> for the details, and use the{" "}
          <Link href="/contact">contact page</Link> if you need to reach us.
        </p>
      </Section>
    </StaticPage>
  );
}
