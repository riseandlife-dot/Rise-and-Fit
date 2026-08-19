export function ProgressBar({
  value,
  max = 100,
  className = "",
}: {
  value: number;
  max?: number;
  className?: string;
}) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`h-2 w-full overflow-hidden rounded-full bg-[rgb(var(--surface))] ${className}`}
    >
      <div
        className="h-full rounded-full bg-[rgb(var(--primary))] transition-[width]"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
