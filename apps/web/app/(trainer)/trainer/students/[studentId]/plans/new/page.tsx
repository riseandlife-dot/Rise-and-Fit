import { getExerciseCatalog } from "@rising-life/data";
import { createClient } from "@/lib/supabase/server";
import { NewPlanForm } from "./NewPlanForm";

export default async function NewWorkoutPlanPage({
  params,
}: {
  params: Promise<{ studentId: string }>;
}) {
  const { studentId } = await params;
  const supabase = await createClient();
  const exercises = await getExerciseCatalog(supabase);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Novo treino</h1>
      <NewPlanForm studentId={studentId} exercises={exercises} />
    </div>
  );
}
