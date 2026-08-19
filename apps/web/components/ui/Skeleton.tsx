export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-2xl bg-[rgb(var(--surface))] ${className}`} />;
}

export function CardSkeleton() {
  return (
    <div className="space-y-3 rounded-3xl border border-[rgb(var(--border))] p-4">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="h-8 w-32" />
      <Skeleton className="h-3 w-40" />
    </div>
  );
}
