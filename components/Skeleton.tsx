export function CardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="skeleton aspect-[288/412] w-full rounded-none" />
      <div className="space-y-2 p-3">
        <div className="skeleton h-3 w-4/5 rounded" />
        <div className="skeleton h-3 w-1/2 rounded" />
      </div>
    </div>
  );
}

export function GridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}

export function RowSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="flex gap-3 overflow-hidden">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="w-[136px] shrink-0 sm:w-[152px]">
          <CardSkeleton />
        </div>
      ))}
    </div>
  );
}

export function BlockSkeleton({ className = "h-40 w-full" }: { className?: string }) {
  return <div className={`skeleton ${className}`} />;
}
