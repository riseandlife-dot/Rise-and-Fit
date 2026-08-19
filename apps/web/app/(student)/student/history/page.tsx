import { getSessionHistory } from "@rising-life/data";
import { createClient } from "@/lib/supabase/server";

export default async function HistoryPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;

  const sessions = await getSessionHistory(supabase, auth.user.id);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Histórico de treinos</h1>
      {sessions.length === 0 ? (
        <p className="text-sm opacity-70">Nenhuma sessão registrada ainda.</p>
      ) : (
        <ul className="space-y-3">
          {sessions.map((s) => (
            <li key={s.id} className="rounded-lg border border-[rgb(var(--border))] p-4">
              <div className="flex items-center justify-between">
                <span className="font-medium">{s.workout_plans?.title ?? "Treino"}</span>
                <span className="text-xs opacity-60">
                  {new Date(s.performed_at).toLocaleString("pt-BR")}
                </span>
              </div>
              {s.workout_plan_days?.label && (
                <p className="text-sm opacity-70">{s.workout_plan_days.label}</p>
              )}
              {s.overall_notes && <p className="mt-1 text-sm">{s.overall_notes}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
