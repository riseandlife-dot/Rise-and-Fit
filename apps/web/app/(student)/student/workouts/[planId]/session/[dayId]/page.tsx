import { notFound } from "next/navigation";
import { getWorkoutPlanDetail } from "@rising-life/data";
import { createClient } from "@/lib/supabase/server";
import { SessionForm } from "./SessionForm";

export default async function SessionPage({
  params,
}: {
  params: Promise<{ planId: string; dayId: string }>;
}) {
  const { planId, dayId } = await params;
  const supabase = await createClient();
  const plan = await getWorkoutPlanDetail(supabase, planId);
  const day = plan.workout_plan_days.find((d) => d.id === dayId);
  if (!day) notFound();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">{plan.title}</h1>
        <p className="text-sm opacity-70">{day.label}</p>
      </div>
      <SessionForm planId={plan.id} dayId={day.id} exercises={day.workout_plan_exercises} />
    </div>
  );
}
