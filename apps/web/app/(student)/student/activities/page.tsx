import Link from "next/link";
import { Activity as ActivityIcon, Plug } from "lucide-react";
import { getStravaActivities, getStravaConnection } from "@rising-life/data";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";

const TYPE_LABEL: Record<string, string> = {
  Run: "Corrida",
  Ride: "Pedal",
  Walk: "Caminhada",
  Swim: "Natação",
};

export default async function ActivitiesPage() {
  const supabase = await createClient();
  const connection = await getStravaConnection(supabase);
  const activities = connection ? await getStravaActivities(supabase, connection.student_id) : [];

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold">Atividades</h1>

      {!connection ? (
        <EmptyState
          icon={<Plug className="h-6 w-6" aria-hidden="true" />}
          title="Conecte uma fonte de atividades"
          description="Conecte o Strava para importar corridas, pedaladas e outras atividades automaticamente."
          action={
            <Link href="/student/profile/integrations">
              <Button>Ir para Integrações</Button>
            </Link>
          }
        />
      ) : activities.length === 0 ? (
        <EmptyState
          icon={<ActivityIcon className="h-6 w-6" aria-hidden="true" />}
          title="Nenhuma atividade sincronizada ainda"
          description="Sincronize sua conta em Perfil > Integrações para trazer suas atividades recentes."
          action={
            <Link href="/student/profile/integrations">
              <Button variant="secondary">Sincronizar agora</Button>
            </Link>
          }
        />
      ) : (
        <ul className="space-y-2">
          {activities.map((a) => (
            <li key={a.id}>
              <Card className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[rgb(var(--accent-teal))]/15 text-[rgb(var(--accent-teal))]">
                    <ActivityIcon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-medium">{a.name}</p>
                    <Badge tone="muted">{TYPE_LABEL[a.type] ?? a.type}</Badge>
                  </div>
                </div>
                <div className="text-right text-sm text-[rgb(var(--muted-foreground))]">
                  {a.distance_m != null && (
                    <p className="font-display text-base font-semibold text-[rgb(var(--foreground))]">
                      {(a.distance_m / 1000).toFixed(1)} km
                    </p>
                  )}
                  {a.started_at && <p>{new Date(a.started_at).toLocaleDateString("pt-BR")}</p>}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
