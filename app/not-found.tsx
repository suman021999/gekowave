import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-x flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="text-6xl">🦎</p>
      <h1 className="mt-4 text-2xl font-black text-fg">This page slipped away</h1>
      <p className="mt-2 max-w-md text-sm text-fg-faint">
        The series or chapter you were looking for is not available on the upstream source (it may
        have been renamed or removed).
      </p>
      <div className="mt-6 flex gap-3">
        <Link href="/" className="btn-primary">
          Back home
        </Link>
        <Link href="/browse" className="btn-ghost">
          Browse catalogue
        </Link>
      </div>
    </div>
  );
}
