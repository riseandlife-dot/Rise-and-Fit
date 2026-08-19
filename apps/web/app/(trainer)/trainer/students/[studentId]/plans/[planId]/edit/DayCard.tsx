import type { Tables, WorkoutPlanDayWithExercises } from "@rising-life/types";
import { DeleteDayButton, DeleteExerciseButton } from "./DeleteButtons";
import { AddExerciseForm } from "./AddExerciseForm";

export function DayCard({
  day,
  planId,
  studentId,
  exercises,
}: {
  day: WorkoutPlanDayWithExercises;
  planId: string;
  studentId: string;
  exercises: Tables<"exercise_catalog">[];
}) {
  return (
    <div className="space-y-3 rounded-lg border border-[rgb(var(--border))] p-4">
      <div className="flex items-center justify-between">
        <h3 className="font-medium">{day.label}</h3>
        <DeleteDayButton dayId={day.id} planId={planId} studentId={studentId} />
      </div>

      <ul className="space-y-1 text-sm">
        {day.workout_plan_exercises.map((ex) => (
          <li
            key={ex.id}
            className="flex items-center justify-between border-b border-[rgb(var(--border))] py-1"
          >
            <span>
              {ex.exercise_catalog.name} — {ex.prescribed_sets ?? "—"}x{ex.prescribed_reps ?? "—"}
              {ex.prescribed_load_kg ? ` · ${ex.prescribed_load_kg}kg` : ""}
            </span>
            <DeleteExerciseButton exerciseRowId={ex.id} planId={planId} studentId={studentId} />
          </li>
        ))}
      </ul>

      <AddExerciseForm dayId={day.id} planId={planId} studentId={studentId} exercises={exercises} />
    </div>
  );
}
