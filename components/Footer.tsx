import Link from "next/link";

const BROWSE = [
  { href: "/browse?type=manhwa", label: "Manhwa" },
  { href: "/browse?type=manhua", label: "Manhua" },
  { href: "/browse?type=manga", label: "Manga" },
  { href: "/browse?sort=rating", label: "Top rated" },
  { href: "/browse?sort=latest", label: "Latest updates" },
];

const COMPANY = [
  { href: "/about", label: "About us" },
  { href: "/contact", label: "Contact us" },
  { href: "/library", label: "My library" },
];

const LEGAL = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms & Conditions" },
];

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-bg/80">
      <div className="container-x grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <p className="text-base font-extrabold text-fg">
            Geko<span className="text-brand-400">Wave</span>
          </p>
          <p className="mt-3 max-w-md text-xs leading-relaxed text-fg-faint">
            Reader-only. no pop-ups, no tracking.
          </p>
        </div>

        <nav>
          <p className="text-xs font-bold uppercase tracking-wider text-fg-faint">Browse</p>
          <ul className="mt-3 space-y-2 text-sm text-fg-muted">
            {BROWSE.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-fg">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav>
          <p className="text-xs font-bold uppercase tracking-wider text-fg-faint">Site</p>
          <ul className="mt-3 space-y-2 text-sm text-fg-muted">
            {COMPANY.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-fg">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-fg-faint">Legal</p>
          <ul className="mt-3 space-y-2 text-sm text-fg-muted">
            {LEGAL.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-fg">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <p className="mt-6 text-xs font-bold uppercase tracking-wider text-fg-faint">Note</p>
          <p className="mt-2 text-xs leading-relaxed text-fg-faint">
            GekoWave hosts no content. All artwork and translations belong to their authors and
            publishers — support the official releases when you can.
          </p>
        </div>
      </div>

      <div className="border-t border-line py-5">
        <div className="container-x flex flex-col gap-2 text-xs text-fg-faint sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} GekoWave · reader-only demo build</p>
          <nav className="flex flex-wrap gap-4 sm:ml-auto">
            {LEGAL.map((item) => (
              <Link key={item.href} href={item.href} className="hover:text-fg">
                {item.label}
              </Link>
            ))}
            <Link href="/about" className="hover:text-fg">
              About
            </Link>
            <Link href="/contact" className="hover:text-fg">
              Contact
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
