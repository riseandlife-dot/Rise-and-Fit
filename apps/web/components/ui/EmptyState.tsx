import type { ReactNode } from "react";

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-[rgb(var(--border))] p-8 text-center">
      {icon && <div className="text-[rgb(var(--muted-foreground))]">{icon}</div>}
      <div className="space-y-1">
        <p className="font-medium">{title}</p>
        {description && <p className="text-sm text-[rgb(var(--muted-foreground))]">{description}</p>}
      </div>
      {action}
    </div>
  );
}
