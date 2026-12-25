import type { Metadata } from "next";
import Link from "next/link";
import { Section, StaticPage } from "@/components/StaticPage";
import { ContactForm } from "./ContactForm";
import { SITE } from "@/lib/config";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Get in touch about a bug, a broken series, a feature idea or a delisting request.",
};

const UPDATED = "26 September 2026";

export default function ContactPage() {
  return (
    <StaticPage
      eyebrow="Contact"
      title="Contact us"
      updated={UPDATED}
      intro={
        <p>
          Found a broken chapter, a missing cover, or something that just doesn&apos;t work? Tell us
          below. The more specific you are — series name, chapter number, what you expected versus
          what happened — the faster it gets looked at.
        </p>
      }
    >
      <ContactForm />

      <Section title="Before you write">
        <ul>
          <li>
            <strong>Missing or empty chapters</strong> are almost always an upstream problem: the
            source renamed the series, renumbered it, or took it down. GekoWave has no copy to fall
            back on. Reload once, and if it is still empty, let us know the series and chapter so we
            can confirm.
          </li>
          <li>
            <strong>Images that won&apos;t load</strong> are usually a network or ad-blocker issue
            between you and the source CDN. The app automatically retries blocked images through its
            own relay, so a persistent failure is worth reporting.
          </li>
          <li>
            <strong>Your library disappeared?</strong> It is stored in your browser only, so clearing
            site data or using private browsing removes it. See the{" "}
            <Link href="/privacy">privacy policy</Link>.
          </li>
        </ul>
      </Section>

      <Section title="Takedowns and rights">
        <p>
          GekoWave hosts nothing — every series and page is streamed from the upstream source,{" "}
          <a href={SITE.upstream.url} target="_blank" rel="noreferrer noopener">
            {SITE.upstream.name}
          </a>
          . Content removal therefore has to be requested from them directly.
        </p>
        <p>
          If you are a rights holder and would rather this reader simply stopped linking to a
          particular series, choose <strong>&ldquo;Please stop linking to a series&rdquo;</strong>{" "}
          above and include the title and your relationship to it. We will review it and act in good
          faith.
        </p>
      </Section>

      <Section title="Response times">
        <p>
          This is a small project run alongside everything else, so replies are not instant — but
          every message is read. Bug reports with reproduction steps get priority; please don&apos;t
          send the same message more than once.
        </p>
      </Section>

      <Section title="Also worth reading">
        <ul>
          <li>
            <Link href="/about">About GekoWave</Link> — what it is, how it is built, where the data
            comes from.
          </li>
          <li>
            <Link href="/privacy">Privacy Policy</Link> — no accounts, no cookies, no analytics.
          </li>
          <li>
            <Link href="/terms">Terms &amp; Conditions</Link> — acceptable use and disclaimers.
          </li>
        </ul>
      </Section>
    </StaticPage>
  );
}
