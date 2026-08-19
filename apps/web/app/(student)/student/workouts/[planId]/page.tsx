import Link from "next/link";
import { Play } from "lucide-react";
import { getWorkoutPlanDetail } from "@rising-life/data";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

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
        <h1 className="font-display text-2xl font-semibold">{plan.title}</h1>
        {plan.description && <p className="text-sm text-[rgb(var(--muted-foreground))]">{plan.description}</p>}
      </div>

      <div className="space-y-4">
        {plan.workout_plan_days.map((day) => (
          <Card key={day.id} className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-medium">{day.label}</h2>
              <Link href={`/student/workouts/${plan.id}/session/${day.id}`}>
                <Button className="px-3 py-2 text-xs">
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  Iniciar sessão
                </Button>
              </Link>
            </div>
            <ul className="space-y-2 text-sm">
              {day.workout_plan_exercises.map((ex) => (
                <li
                  key={ex.id}
                  className="flex justify-between border-b border-[rgb(var(--border))] py-1.5 last:border-0"
                >
                  <span>{ex.exercise_catalog?.name}</span>
                  <span className="text-[rgb(var(--muted-foreground))]">
                    {ex.prescribed_sets ?? "—"}x{ex.prescribed_reps ?? "—"}
                    {ex.prescribed_load_kg ? ` · ${ex.prescribed_load_kg}kg` : ""}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  );
}
