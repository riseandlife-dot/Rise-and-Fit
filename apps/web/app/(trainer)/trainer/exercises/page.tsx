import { getExerciseCatalog } from "@rising-life/data";
import { createClient } from "@/lib/supabase/server";
import { NewExerciseForm } from "./NewExerciseForm";

export default async function TrainerExercisesPage() {
  const supabase = await createClient();
  const exercises = await getExerciseCatalog(supabase);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Catálogo de exercícios</h1>

      <NewExerciseForm />

      <ul className="space-y-2">
        {exercises.map((ex) => (
          <li key={ex.id} className="rounded-lg border border-[rgb(var(--border))] p-4">
            <div className="flex items-center justify-between">
              <span className="font-medium">{ex.name}</span>
              <span className="text-xs uppercase opacity-60">
                {ex.created_by ? "Personalizado" : "Global"}
              </span>
            </div>
            {ex.muscle_group && <p className="text-sm opacity-70">{ex.muscle_group}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
