import { ThemeToggle } from "@/components/ThemeToggle";
import { BottomNavigation } from "@/components/ui/BottomNavigation";
import { TopBar } from "@/components/ui/TopBar";
import type { NavItem } from "@/components/ui/nav";

const NAV: NavItem[] = [
  { href: "/student/dashboard", label: "Hoje", icon: "home" },
  { href: "/student/workouts", label: "Treinos", icon: "dumbbell" },
  { href: "/student/evolution", label: "Progresso", icon: "trending-up" },
  { href: "/student/activities", label: "Atividades", icon: "activity" },
  { href: "/student/profile", label: "Perfil", icon: "user" },
];

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      {/* Mobile: minimal top bar (brand + theme toggle only — nav lives in the bottom bar). */}
      <header className="flex items-center justify-between border-b border-[rgb(var(--border))] px-4 py-3 md:hidden">
        <span className="font-display text-lg font-semibold">Rise and Life</span>
        <ThemeToggle />
      </header>

      <TopBar items={NAV} brand="Rise and Life" right={<ThemeToggle />} />

      <main className="mx-auto max-w-4xl px-4 pb-24 pt-6 md:px-6 md:pb-10">{children}</main>

      <BottomNavigation items={NAV} />
    </div>
  );
}
