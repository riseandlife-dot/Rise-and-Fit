import { Activity } from "lucide-react";
import { getStravaActivities, getStravaConnection } from "@rising-life/data";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SyncButton, DisconnectButton } from "./StravaButtons";

const ERROR_MESSAGES: Record<string, string> = {
  denied: "Você recusou o acesso no Strava.",
  invalid_state: "Sessão de conexão expirada ou inválida. Tente novamente.",
  exchange_failed: "Não foi possível concluir a conexão com o Strava.",
  unknown: "Algo deu errado ao conectar com o Strava.",
};

export default async function IntegrationsPage({
  searchParams,
}: {
  searchParams: Promise<{ connected?: string; error?: string }>;
}) {
  const { connected, error } = await searchParams;
  const supabase = await createClient();
  const connection = await getStravaConnection(supabase);
  const activities = connection ? await getStravaActivities(supabase, connection.student_id) : [];

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold">Integrações</h1>

      {connected && (
        <p className="rounded-2xl border border-[rgb(var(--primary))] p-3 text-sm text-[rgb(var(--primary))]">
          Strava conectado com sucesso!
        </p>
      )}
      {error && (
        <p className="rounded-2xl border border-[rgb(var(--danger))] p-3 text-sm text-[rgb(var(--danger))]">
          {ERROR_MESSAGES[error] ?? ERROR_MESSAGES.unknown}
        </p>
      )}

      <Card className="space-y-3">
        <h2 className="font-medium">Strava</h2>
        {!connection ? (
          <>
            <p className="text-sm text-[rgb(var(--muted-foreground))]">
              Conecte sua conta Strava para importar corridas, pedaladas e outras atividades
              automaticamente.
            </p>
            <a href="/api/strava/authorize">
              <Button>Conectar com Strava</Button>
            </a>
          </>
        ) : (
          <>
            <p className="text-sm text-[rgb(var(--muted-foreground))]">
              Conectado (atleta #{connection.strava_athlete_id}) desde{" "}
              {new Date(connection.created_at).toLocaleDateString("pt-BR")}.
            </p>
            <div className="flex gap-3">
              <SyncButton />
              <DisconnectButton />
            </div>
          </>
        )}
      </Card>

      {activities.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-medium uppercase tracking-wide text-[rgb(var(--muted-foreground))]">
            Atividades externas
          </h2>
          <ul className="space-y-2">
            {activities.map((a) => (
              <li key={a.id}>
                <Card className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Activity className="h-4 w-4 text-[rgb(var(--accent-teal))]" aria-hidden="true" />
                    <div>
                      <p className="font-medium">{a.name}</p>
                      <Badge tone="muted">{a.type}</Badge>
                    </div>
                  </div>
                  <div className="text-right text-sm text-[rgb(var(--muted-foreground))]">
                    {a.distance_m != null && <p>{(a.distance_m / 1000).toFixed(1)} km</p>}
                    {a.started_at && <p>{new Date(a.started_at).toLocaleDateString("pt-BR")}</p>}
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
