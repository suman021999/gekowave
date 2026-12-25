import Link from "next/link";
import type { ReactNode } from "react";

/** Shared shell for the static legal / info pages. */
export function StaticPage({
  eyebrow,
  title,
  updated,
  intro,
  children,
}: {
  eyebrow: string;
  title: string;
  updated: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="container-x py-10 sm:py-14">
      <article className="surface mx-auto max-w-3xl p-6 sm:p-10">
        <header className="mb-8 border-b border-line pb-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-300">
            {eyebrow}
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-fg sm:text-4xl">{title}</h1>
          <p className="mt-3 text-sm text-fg-faint">Last updated {updated}</p>
          {intro ? <div className="mt-5 text-[15px] leading-relaxed text-fg-muted">{intro}</div> : null}
        </header>

        <div className="space-y-8 text-[15px] leading-relaxed text-fg-muted">{children}</div>

        <footer className="mt-10 flex flex-wrap items-center gap-3 border-t border-line pt-6">
          <Link href="/" className="btn-primary">
            Back to reading
          </Link>
          <Link href="/browse" className="btn-ghost">
            Browse the catalogue
          </Link>
          <Link href="/contact" className="ml-auto text-sm font-semibold text-brand-300 hover:text-fg">
            Questions? Contact us →
          </Link>
        </footer>
      </article>
    </div>
  );
}

export function Section({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id}>
      <h2 className="text-lg font-extrabold tracking-tight text-fg">{title}</h2>
      <div className="mt-2 space-y-3 [&_a]:font-semibold [&_a]:text-brand-300 [&_a]:underline-offset-4 [&_a:hover]:underline [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-fg [&_ul]:space-y-1.5">
        {children}
      </div>
    </section>
  );
}
