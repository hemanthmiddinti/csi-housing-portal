export function SkeletonCard({ rows = 1 }: { rows?: number }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton h-5 w-full" style={{ width: i === 0 ? "60%" : "100%" }} />
      ))}
    </div>
  );
}

export function SkeletonStatGrid({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-2">
          <div className="skeleton h-3 w-16" />
          <div className="skeleton h-7 w-24" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonChart() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
      <div className="skeleton h-4 w-40 mb-4" />
      <div className="skeleton h-56 w-full" />
    </div>
  );
}
