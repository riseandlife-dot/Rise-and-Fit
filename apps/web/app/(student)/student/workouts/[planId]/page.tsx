import Link from "next/link";
import { getWorkoutPlanDetail } from "@rising-life/data";
import { createClient } from "@/lib/supabase/server";

export default async function WorkoutPlanDetailPage({
  params,
}: {
  params: Promise<{ planId: string }>;
}) {
  const { planId } = await params;
  const supabase = await createClient();
  const plan = await getWorkoutPlanDetail(supabase, planId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">{plan.title}</h1>
        {plan.description && <p className="text-sm opacity-70">{plan.description}</p>}
      </div>

      <div className="space-y-4">
        {plan.workout_plan_days.map((day) => (
          <div key={day.id} className="rounded-lg border border-[rgb(var(--border))] p-4">
            <div className="flex items-center justify-between">
              <h2 className="font-medium">{day.label}</h2>
              <Link
                href={`/student/workouts/${plan.id}/session/${day.id}`}
                className="rounded-md bg-[rgb(var(--primary))] px-3 py-1.5 text-sm font-medium text-[rgb(var(--primary-foreground))]"
              >
                Iniciar sessão
              </Link>
            </div>
            <ul className="mt-3 space-y-2 text-sm">
              {day.workout_plan_exercises.map((ex) => (
                <li key={ex.id} className="flex justify-between border-b border-[rgb(var(--border))] py-1">
                  <span>{ex.exercise_catalog?.name}</span>
                  <span className="opacity-70">
                    {ex.prescribed_sets ?? "—"}x{ex.prescribed_reps ?? "—"}
                    {ex.prescribed_load_kg ? ` · ${ex.prescribed_load_kg}kg` : ""}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
