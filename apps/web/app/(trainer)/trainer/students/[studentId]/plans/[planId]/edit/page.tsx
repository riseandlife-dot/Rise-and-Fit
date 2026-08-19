import { getExerciseCatalog, getWorkoutPlanDetail } from "@rising-life/data";
import { createClient } from "@/lib/supabase/server";
import { PlanMetaForm } from "./PlanMetaForm";
import { AddDayForm } from "./AddDayForm";
import { DayCard } from "./DayCard";

export default async function EditWorkoutPlanPage({
  params,
}: {
  params: Promise<{ studentId: string; planId: string }>;
}) {
  const { studentId, planId } = await params;
  const supabase = await createClient();
  const [plan, exercises] = await Promise.all([
    getWorkoutPlanDetail(supabase, planId),
    getExerciseCatalog(supabase),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Editar treino</h1>
      <PlanMetaForm plan={plan} studentId={studentId} />

      <div className="space-y-4">
        {plan.workout_plan_days.map((day) => (
          <DayCard
            key={day.id}
            day={day}
            planId={planId}
            studentId={studentId}
            exercises={exercises}
          />
        ))}
      </div>

      <AddDayForm planId={planId} studentId={studentId} nextOrderIndex={plan.workout_plan_days.length} />
    </div>
  );
}
