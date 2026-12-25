import type { Metadata } from "next";
import Link from "next/link";
import { Section, StaticPage } from "@/components/StaticPage";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The terms covering use of GekoWave, a reader-only front-end for a third-party catalogue.",
};

const UPDATED = "26 September 2026";

export default function TermsPage() {
  return (
    <StaticPage
      eyebrow="Legal"
      title="Terms &amp; Conditions"
      updated={UPDATED}
      intro={
        <p>
          By using GekoWave you agree to these terms. They are deliberately short: this is a
          reader, not a service with accounts, payments or user content.
        </p>
      }
    >
      <Section title="1. What GekoWave is">
        <p>
          GekoWave is a <strong>reader-only front-end</strong>. It does not host, upload, store or
          distribute any comic, artwork or translation. Every series, chapter and page image is
          fetched on demand from the third-party source{" "}
          <a href="https://www.mgeko.cc/" target="_blank" rel="noreferrer noopener">
            mgeko.cc
          </a>{" "}
          and rendered for you in a nicer reading interface.
        </p>
      </Section>

      <Section title="2. Content and ownership">
        <ul>
          <li>
            All manga, manhwa, manhua, artwork, covers and translations belong to their respective
            authors, artists, publishers and scanlation groups. GekoWave claims no ownership of any
            of it.
          </li>
          <li>
            Where an official release exists, please buy it. Fan translations are the work of
            volunteers and supporting the original creators is how more of this gets made.
          </li>
          <li>
            The GekoWave name, layout and source code belong to the project; the content it displays
            does not.
          </li>
        </ul>
      </Section>

      <Section title="3. Your responsibilities">
        <p>By using the site you agree that you will not:</p>
        <ul>
          <li>
            use it for anything unlawful in your jurisdiction, or to access material you are not
            permitted to view;
          </li>
          <li>
            scrape, mirror, bulk-download or redistribute content through it — it is meant for one
            person reading one chapter at a time;
          </li>
          <li>
            send abusive request volumes. The upstream source is run by other people, and
            hammering it degrades it for everyone;
          </li>
          <li>
            attempt to abuse the image relay endpoint for anything other than loading catalogue
            images (it is restricted to an allow-list of source domains for exactly this reason).
          </li>
        </ul>
      </Section>

      <Section title="4. Availability and accuracy">
        <p>
          The site depends entirely on a third party. Series can be renamed, re-chaptered, taken
          down or blocked at any moment, and the upstream page layout can change without notice.
          That can produce missing covers, empty chapter lists or a broken reader through no fault
          of yours. Everything is provided <strong>&ldquo;as is&rdquo;</strong>, with no warranty
          of availability, accuracy or fitness for a particular purpose.
        </p>
      </Section>

      <Section title="5. No accounts, no service level">
        <p>
          There are no accounts, subscriptions or paid features. Your library and reading progress
          are stored locally in your browser and can vanish if you clear your site data — that is
          expected behaviour, not data loss on our side. Nothing here creates a service-level
          obligation.
        </p>
      </Section>

      <Section title="6. Limitation of liability">
        <p>
          To the maximum extent permitted by law, GekoWave and its maintainers are not liable for
          any indirect, incidental or consequential damages, or for any loss arising from your use
          of — or inability to use — the site or the content it displays.
        </p>
      </Section>

      <Section title="7. Takedowns">
        <p>
          GekoWave holds no content to remove. If you are a rights holder and want something
          removed, the request must go to the upstream source that serves it. If you would like the
          app to stop linking to a particular series, use the{" "}
          <Link href="/contact">contact page</Link> and we will look at it.
        </p>
      </Section>

      <Section title="8. Changes">
        <p>
          These terms may change as the project changes. Continued use after an update counts as
          acceptance; the &ldquo;last updated&rdquo; date above reflects the current version.
        </p>
      </Section>
    </StaticPage>
  );
}
