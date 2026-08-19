import type { ReactNode } from "react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { Card } from "./Card";

export function MetricCard({
  label,
  value,
  unit,
  delta,
  deltaLabel,
  icon,
  className = "",
}: {
  label: string;
  value: string;
  unit?: string;
  /** Sign only decides which arrow to show — no assumption about whether up/down is "good". */
  delta?: number;
  deltaLabel?: string;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <Card className={`space-y-1 ${className}`}>
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-wide text-[rgb(var(--muted-foreground))]">{label}</p>
        {icon}
      </div>
      <p className="font-display text-3xl font-semibold">
        {value}
        {unit && <span className="ml-1 text-base font-normal text-[rgb(var(--muted-foreground))]">{unit}</span>}
      </p>
      {delta != null && deltaLabel && (
        <p className="flex items-center gap-1 text-xs text-[rgb(var(--muted-foreground))]">
          {delta < 0 ? (
            <TrendingDown className="h-3 w-3" aria-hidden="true" />
          ) : delta > 0 ? (
            <TrendingUp className="h-3 w-3" aria-hidden="true" />
          ) : null}
          {deltaLabel}
        </p>
      )}
    </Card>
  );
}
