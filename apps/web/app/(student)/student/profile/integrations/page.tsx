import { getStravaConnection } from "@rising-life/data";
import { createClient } from "@/lib/supabase/server";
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
              automaticamente. As atividades aparecem na aba Atividades.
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

      <Card className="space-y-2">
        <h2 className="font-medium">Samsung Health</h2>
        <p className="text-sm text-[rgb(var(--muted-foreground))]">
          Ainda não disponível. No Android, a integração dependerá do Health Connect; não existe
          hoje uma forma de conectar direto pelo navegador.
        </p>
      </Card>
    </div>
  );
}
