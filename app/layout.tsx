import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { themeInitScript } from "@/lib/themeScript";

export const metadata: Metadata = {
  title: {
    default: "GekoWave — read manhwa, manga & manhua online",
    template: "%s · GekoWave",
  },
  description:
    "A fast reader for manhwa, manga and manhua. Vertical webtoon scroll, chapter tracking and a local library — no account needed.",
  applicationName: "GekoWave",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // `dark` is the server-rendered default; the inline script below corrects it
    // from localStorage / the OS preference before the first paint.
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-dvh">
        <Header />
        <main className="pt-16">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
