import "./Skeleton.css";

export function SkeletonBlock({ className = "" }) {
  return <span aria-hidden="true" className={`skeleton-block ${className}`} />;
}

export function StatusSkeleton({ label = "Loading..." }) {
  return (
    <main className="status-skeleton" aria-busy="true">
      <div className="status-skeleton-card" role="status">
        <SkeletonBlock className="status-skeleton-icon" />
        <div className="status-skeleton-copy">
          <SkeletonBlock className="status-skeleton-title" />
          <SkeletonBlock className="status-skeleton-line" />
        </div>
        <span className="sr-only">{label}</span>
      </div>
    </main>
  );
}

export function CourseGridSkeleton({ count = 6, columns = "sm:grid-cols-2 xl:grid-cols-3" }) {
  return (
    <div className={`grid grid-cols-1 gap-4 ${columns}`} aria-busy="true" aria-label="Loading courses">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111111]">
          <SkeletonBlock className="h-40 w-full rounded-none sm:h-44" />
          <div className="space-y-3 p-5">
            <SkeletonBlock className="h-4 w-3/4" />
            <SkeletonBlock className="h-3 w-full" />
            <SkeletonBlock className="h-3 w-1/2" />
            <SkeletonBlock className="h-10 w-full rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function StatGridSkeleton({ count = 4, columns = "sm:grid-cols-2 lg:grid-cols-4" }) {
  return (
    <div className={`grid grid-cols-1 gap-4 ${columns}`} aria-busy="true" aria-label="Loading statistics">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="rounded-2xl border border-white/[0.08] bg-[#111111] p-5">
          <SkeletonBlock className="h-4 w-28 max-w-[70%]" />
          <SkeletonBlock className="mt-5 h-8 w-20" />
        </div>
      ))}
    </div>
  );
}

export function ProgressSkeleton() {
  return (
    <section className="space-y-5" aria-busy="true" aria-label="Loading progress">
      <div className="rounded-2xl border border-white/[0.08] bg-[#111111] p-5 sm:p-6">
        <SkeletonBlock className="h-4 w-40 max-w-[70%]" />
        <SkeletonBlock className="mt-6 h-8 w-24" />
        <SkeletonBlock className="mt-5 h-2 w-full rounded-full" />
        <SkeletonBlock className="mt-4 h-3 w-52 max-w-[85%]" />
      </div>
      <StatGridSkeleton count={2} columns="sm:grid-cols-2" />
    </section>
  );
}

const PageSkeleton = () => (
  <div className="page-skeleton" aria-busy="true" aria-label="Loading page">
    <div className="page-skeleton-inner">
      <div className="page-skeleton-header">
        <SkeletonBlock className="page-skeleton-logo" />
        <SkeletonBlock className="page-skeleton-avatar" />
      </div>
      <div className="page-skeleton-heading">
        <SkeletonBlock className="page-skeleton-heading-main" />
        <SkeletonBlock className="page-skeleton-heading-copy" />
      </div>
      <div className="page-skeleton-grid">
        {[1, 2, 3].map((item) => (
          <div className="page-skeleton-card" key={item}>
            <SkeletonBlock className="page-skeleton-card-cover" />
            <SkeletonBlock className="page-skeleton-line page-skeleton-line-title" />
            <SkeletonBlock className="page-skeleton-line" />
            <SkeletonBlock className="page-skeleton-line page-skeleton-line-medium" />
            <SkeletonBlock className="page-skeleton-line page-skeleton-line-short" />
            <SkeletonBlock className="page-skeleton-button" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default PageSkeleton;
