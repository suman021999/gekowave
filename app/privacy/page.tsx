import type { Metadata } from "next";
import Link from "next/link";
import { Section, StaticPage } from "@/components/StaticPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How GekoWave handles data: no accounts, no cookies, no analytics. Bookmarks and reading progress stay in your browser.",
};

const UPDATED = "26 September 2026";

export default function PrivacyPolicyPage() {
  return (
    <StaticPage
      eyebrow="Legal"
      title="Privacy Policy"
      updated={UPDATED}
      intro={
        <p>
          The short version: <strong>GekoWave collects nothing about you.</strong> There are no
          accounts, no cookies, no analytics and no advertising trackers. The only data that exists
          is stored by your own browser on your own device.
        </p>
      }
    >
      <Section title="1. The short version">
        <ul>
          <li>No sign-up, no email address, no profile.</li>
          <li>No cookies, no session storage, no fingerprinting.</li>
          <li>No analytics, no ad networks, no third-party tracking scripts.</li>
          <li>Your library and reading progress never leave your device.</li>
        </ul>
      </Section>

      <Section title="2. What is stored on your device">
        <p>
          Everything personal lives in your browser&apos;s <strong>localStorage</strong>, under
          these keys:
        </p>
        <ul>
          <li>
            <strong>gekowave:bookmarks:v1</strong> — the series you added to your library (title,
            slug, cover URL, the chapter you were on).
          </li>
          <li>
            <strong>gekowave:history:v1</strong> — recently read chapters with a progress value, so
            the &ldquo;continue reading&rdquo; rail and the progress bars work.
          </li>
          <li>
            <strong>gekowave:theme:v1</strong> — your Light / Dark / Auto theme choice.
          </li>
        </ul>
        <p>
          None of this is ever transmitted to us or to anyone else. It is written by JavaScript
          running in your browser and read back the same way. Clearing your site data (or the
          &ldquo;Clear all&rdquo; / &ldquo;Clear history&rdquo; buttons on the{" "}
          <Link href="/library">library page</Link>) deletes it permanently — and because there is
          no server copy, it cannot be recovered.
        </p>
      </Section>

      <Section title="3. What the server does">
        <p>
          GekoWave has no database. Its server-side route handlers exist only to fetch catalogue
          data from the upstream source (mgeko.cc) and return it to your browser as JSON. In doing
          so they:
        </p>
        <ul>
          <li>
            <strong>do not</strong> forward your IP address or any other request header to the
            upstream site — only a fixed browser-style <em>User-Agent</em> string is sent;
          </li>
          <li>
            keep a short-lived, <strong>in-memory</strong> cache of fetched catalogue pages (about 5
            minutes) so a burst of requests doesn&apos;t hammer the source. It holds no personal
            data and is discarded when the process restarts;
          </li>
          <li>
            write nothing to disk, and keep no request or access logs of their own. (Your hosting
            provider may keep standard infrastructure logs — that is outside this
            application&apos;s control.)
          </li>
        </ul>
      </Section>

      <Section title="4. The image relay">
        <p>
          Covers and chapter pages are loaded directly from the upstream content CDN. If your
          browser blocks one of those hot-links, the app retries the same image through our{" "}
          <code className="rounded bg-surface2 px-1.5 py-0.5 text-[13px] text-fg">/api/image-proxy</code>{" "}
          endpoint. That endpoint will only relay hosts on a fixed allow-list (the source CDN
          domains) and returns a <strong>403</strong> for anything else. It stores nothing.
        </p>
      </Section>

      <Section title="5. Third parties">
        <p>
          The upstream source serves the catalogue and the artwork, and their own privacy practices
          apply to their site. GekoWave does not embed third-party advertising, comment systems,
          social widgets or analytics on any page.
        </p>
      </Section>

      <Section title="6. Children">
        <p>
          The catalogue is supplied by a third party and may include material intended for mature
          audiences. The app itself collects no data from anyone, of any age.
        </p>
      </Section>

      <Section title="7. Changes">
        <p>
          If this policy changes, the &ldquo;last updated&rdquo; date at the top of this page will
          change with it. There is no account to notify.
        </p>
      </Section>

      <Section title="8. Contact">
        <p>
          Questions about privacy? Use the <Link href="/contact">contact page</Link>.
        </p>
      </Section>
    </StaticPage>
  );
}
