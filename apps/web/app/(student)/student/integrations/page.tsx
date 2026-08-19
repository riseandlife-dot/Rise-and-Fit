import { getStravaActivities, getStravaConnection } from "@rising-life/data";
import { createClient } from "@/lib/supabase/server";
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
    <div className="space-y-8">
      <h1 className="text-xl font-semibold">Integrações</h1>

      {connected && (
        <p className="rounded-md border border-[rgb(var(--primary))] p-3 text-sm text-[rgb(var(--primary))]">
          Strava conectado com sucesso!
        </p>
      )}
      {error && (
        <p className="rounded-md border border-[rgb(var(--danger))] p-3 text-sm text-[rgb(var(--danger))]">
          {ERROR_MESSAGES[error] ?? ERROR_MESSAGES.unknown}
        </p>
      )}

      <section className="space-y-3 rounded-lg border border-[rgb(var(--border))] p-4">
        <h2 className="font-medium">Strava</h2>
        {!connection ? (
          <>
            <p className="text-sm opacity-70">
              Conecte sua conta Strava para importar corridas, pedaladas e outras atividades
              automaticamente.
            </p>
            <a
              href="/api/strava/authorize"
              className="inline-block rounded-md bg-[rgb(var(--primary))] px-3 py-1.5 text-sm font-medium text-[rgb(var(--primary-foreground))]"
            >
              Conectar com Strava
            </a>
          </>
        ) : (
          <>
            <p className="text-sm opacity-70">
              Conectado (atleta #{connection.strava_athlete_id}) desde{" "}
              {new Date(connection.created_at).toLocaleDateString("pt-BR")}.
            </p>
            <div className="flex gap-3">
              <SyncButton />
              <DisconnectButton />
            </div>
          </>
        )}
      </section>

      {activities.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-medium uppercase opacity-70">Atividades recentes</h2>
          <ul className="space-y-2">
            {activities.map((a) => (
              <li
                key={a.id}
                className="flex items-center justify-between rounded-lg border border-[rgb(var(--border))] p-3 text-sm"
              >
                <div>
                  <span className="font-medium">{a.name}</span>
                  <span className="ml-2 text-xs uppercase opacity-60">{a.type}</span>
                </div>
                <div className="text-right opacity-70">
                  {a.distance_m != null && <span>{(a.distance_m / 1000).toFixed(1)} km</span>}
                  {a.started_at && (
                    <span className="ml-2">{new Date(a.started_at).toLocaleDateString("pt-BR")}</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
