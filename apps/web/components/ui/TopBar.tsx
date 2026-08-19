"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { NAV_ICONS } from "./icons";
import type { NavItem } from "./nav";

export function TopBar({ items, brand, right }: { items: NavItem[]; brand: string; right?: ReactNode }) {
  const pathname = usePathname();

  return (
    <header className="hidden items-center justify-between border-b border-[rgb(var(--border))] px-6 py-3 md:flex">
      <div className="flex items-center gap-8">
        <span className="font-display text-lg font-semibold">{brand}</span>
        <nav aria-label="Navegação principal" className="flex items-center gap-1">
          {items.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = NAV_ICONS[item.icon];
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-2 rounded-2xl px-3 py-2 text-sm font-medium ${
                  active
                    ? "bg-[rgb(var(--primary-soft))] text-[rgb(var(--primary))]"
                    : "text-[rgb(var(--muted-foreground))] hover:bg-[rgb(var(--surface))]"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
      {right}
    </header>
  );
}
