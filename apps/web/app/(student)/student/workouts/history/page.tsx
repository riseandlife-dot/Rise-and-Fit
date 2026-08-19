import { History } from "lucide-react";
import { getSessionHistory } from "@rising-life/data";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";

export default async function WorkoutHistoryPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;

  const sessions = await getSessionHistory(supabase, auth.user.id);

  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-semibold">Histórico</h1>
      {sessions.length === 0 ? (
        <EmptyState
          icon={<History className="h-6 w-6" aria-hidden="true" />}
          title="Nenhuma sessão registrada ainda"
          description="Suas sessões concluídas vão aparecer aqui."
        />
      ) : (
        <ul className="space-y-2">
          {sessions.map((s) => (
            <li key={s.id}>
              <Card>
                <div className="flex items-center justify-between">
                  <span className="font-medium">{s.workout_plans?.title ?? "Treino"}</span>
                  <span className="text-xs text-[rgb(var(--muted-foreground))]">
                    {new Date(s.performed_at).toLocaleString("pt-BR")}
                  </span>
                </div>
                {s.workout_plan_days?.label && (
                  <p className="text-sm text-[rgb(var(--muted-foreground))]">{s.workout_plan_days.label}</p>
                )}
                {s.overall_notes && <p className="mt-1 text-sm">{s.overall_notes}</p>}
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
