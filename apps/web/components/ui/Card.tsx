import type { HTMLAttributes } from "react";

export function Card({
  className = "",
  interactive = false,
  ...props
}: HTMLAttributes<HTMLDivElement> & { interactive?: boolean }) {
  return (
    <div
      className={`rounded-3xl border border-[rgb(var(--border))] bg-[rgb(var(--surface-raised))] p-4 shadow-soft ${
        interactive ? "transition-shadow hover:shadow-raised" : ""
      } ${className}`}
      {...props}
    />
  );
}
