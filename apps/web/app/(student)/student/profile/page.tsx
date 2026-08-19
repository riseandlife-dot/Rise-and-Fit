import Link from "next/link";
import { ChevronRight, LogOut, Plug, UserRound } from "lucide-react";
import { getMyProfile, getMyStudentProfile, getStravaConnection, getMyProfessionalLinks } from "@rising-life/data";
import { createClient } from "@/lib/supabase/server";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { logoutAction } from "../../../(auth)/actions";
import { ProfileForm } from "./ProfileForm";

export default async function ProfilePage() {
  const supabase = await createClient();
  const [profile, studentProfile, stravaConnection, links] = await Promise.all([
    getMyProfile(supabase),
    getMyStudentProfile(supabase),
    getStravaConnection(supabase),
    getMyProfessionalLinks(supabase),
  ]);

  const activeTrainer = links.find((l) => l.status === "active");

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Avatar name={profile.full_name} src={profile.avatar_url} size={56} />
        <div>
          <h1 className="font-display text-2xl font-semibold">{profile.full_name}</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">{profile.email}</p>
        </div>
      </div>

      <div className="space-y-3">
        <SummaryLink
          href="/student/profile/trainer"
          icon={<UserRound className="h-5 w-5" aria-hidden="true" />}
          title="Meu Personal"
          subtitle={activeTrainer ? activeTrainer.professional?.full_name ?? "Vinculado" : "Nenhum personal vinculado"}
        />
        <SummaryLink
          href="/student/profile/integrations"
          icon={<Plug className="h-5 w-5" aria-hidden="true" />}
          title="Integrações"
          subtitle={stravaConnection ? "Strava conectado" : "Nenhuma integração conectada"}
        />
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-medium uppercase tracking-wide text-[rgb(var(--muted-foreground))]">
          Dados pessoais
        </h2>
        <Card>
          <ProfileForm profile={studentProfile} />
        </Card>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium uppercase tracking-wide text-[rgb(var(--muted-foreground))]">
          Notificações · Privacidade · Segurança
        </h2>
        <Card className="text-sm text-[rgb(var(--muted-foreground))]">Em breve.</Card>
      </section>

      <form action={logoutAction}>
        <button
          type="submit"
          className="flex items-center gap-2 text-sm font-medium text-[rgb(var(--danger))]"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sair
        </button>
      </form>
    </div>
  );
}

function SummaryLink({
  href,
  icon,
  title,
  subtitle,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <Link href={href}>
      <Card interactive className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[rgb(var(--primary-soft))] text-[rgb(var(--primary))]">
            {icon}
          </span>
          <div>
            <p className="font-medium">{title}</p>
            <p className="text-sm text-[rgb(var(--muted-foreground))]">{subtitle}</p>
          </div>
        </div>
        <ChevronRight className="h-5 w-5 text-[rgb(var(--muted-foreground))]" aria-hidden="true" />
      </Card>
    </Link>
  );
}
