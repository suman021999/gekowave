import type { Metadata } from "next";
import { Suspense } from "react";
import { BrowseClient } from "./BrowseClient";
import { GridSkeleton } from "@/components/Skeleton";

export const metadata: Metadata = {
  title: "Browse the catalogue",
};

export default function BrowsePage() {
  return (
    <div className="container-x py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-black tracking-tight text-fg sm:text-3xl">Browse</h1>
        <p className="mt-1 text-sm text-fg-faint">
          Filter the whole catalogue by type, genre, status and popularity.
        </p>
      </div>

      <Suspense fallback={<GridSkeleton count={18} />}>
        <BrowseClient />
      </Suspense>
    </div>
  );
}
