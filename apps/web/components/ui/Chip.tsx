"use client";

export function Chip({
  active = false,
  onClick,
  children,
}: {
  active?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-9 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
        active
          ? "bg-[rgb(var(--primary))] text-[rgb(var(--primary-foreground))]"
          : "bg-[rgb(var(--surface))] text-[rgb(var(--muted-foreground))] hover:bg-[rgb(var(--border))]"
      }`}
    >
      {children}
    </button>
  );
}
