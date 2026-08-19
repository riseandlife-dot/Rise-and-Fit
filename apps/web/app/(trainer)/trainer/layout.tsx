import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
import { logoutAction } from "../../(auth)/actions";

const NAV = [
  { href: "/trainer/students", label: "Alunos" },
  { href: "/trainer/exercises", label: "Exercícios" },
];

export default function TrainerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b border-[rgb(var(--border))] px-6 py-4">
        <nav className="flex flex-wrap items-center gap-4 text-sm">
          <span className="font-semibold">Rise and Life · Personal</span>
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="hover:underline">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <form action={logoutAction}>
            <button type="submit" className="text-sm underline">
              Sair
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-5xl p-6">{children}</main>
    </div>
  );
}
