import type { Metadata } from "next";
import { LibraryClient } from "./LibraryClient";

export const metadata: Metadata = {
  title: "My library",
};

export default function LibraryPage() {
  return (
    <div className="container-x py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-black tracking-tight text-fg sm:text-3xl">My library</h1>
        <p className="mt-1 text-sm text-fg-faint">
          Bookmarks, reading progress and the colour theme are stored locally in this browser —
          nothing is uploaded.
        </p>
      </div>
      <LibraryClient />
    </div>
  );
}
