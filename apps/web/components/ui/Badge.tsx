import type { ReactNode } from "react";

type Tone = "primary" | "warning" | "danger" | "muted";

const TONE_CLASSES: Record<Tone, string> = {
  primary: "bg-[rgb(var(--primary-soft))] text-[rgb(var(--primary))]",
  warning: "bg-[rgb(var(--warning))]/15 text-[rgb(var(--warning))]",
  danger: "bg-[rgb(var(--danger))]/15 text-[rgb(var(--danger))]",
  muted: "bg-[rgb(var(--surface))] text-[rgb(var(--muted-foreground))]",
};

/** Status is always icon + text together — never color alone. */
export function Badge({
  tone = "muted",
  icon,
  children,
}: {
  tone?: Tone;
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${TONE_CLASSES[tone]}`}
    >
      {icon}
      {children}
    </span>
  );
}
