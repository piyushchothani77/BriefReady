export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="brand-card p-5 space-y-3">
            <div className="h-3 w-24 rounded-full skeleton-shimmer" />
            <div className="h-7 w-16 rounded-lg skeleton-shimmer" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="brand-card p-5 space-y-4">
            <div className="flex justify-between">
              <div className="h-5 w-40 rounded-lg skeleton-shimmer" />
              <div className="h-5 w-20 rounded-full skeleton-shimmer" />
            </div>
            <div className="h-2 w-full rounded-full skeleton-shimmer" />
            <div className="flex justify-between pt-2">
              <div className="h-3 w-24 rounded skeleton-shimmer" />
              <div className="h-7 w-20 rounded-lg skeleton-shimmer" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function WorkspaceSkeleton() {
  return (
    <div className="space-y-6">
      <div className="brand-card p-5 space-y-3">
        <div className="h-3 w-36 rounded skeleton-shimmer" />
        <div className="h-4 w-full rounded skeleton-shimmer" />
        <div className="h-4 w-3/4 rounded skeleton-shimmer" />
      </div>
      <div className="h-12 w-full rounded-2xl skeleton-shimmer" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {[1, 2, 3].map((i) => (
          <div key={i} className="brand-card p-5 space-y-3">
            <div className="h-5 w-28 rounded skeleton-shimmer" />
            <div className="h-24 w-full rounded-xl skeleton-shimmer" />
            <div className="h-24 w-full rounded-xl skeleton-shimmer" />
          </div>
        ))}
      </div>
    </div>
  );
}
