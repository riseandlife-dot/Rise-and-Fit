"use client";

import { useActionState } from "react";
import type { Tables } from "@rising-life/types";
import { addWorkoutPlanExerciseAction, type ActionState } from "../../../../../actions";

export function AddExerciseForm({
  dayId,
  planId,
  studentId,
  exercises,
}: {
  dayId: string;
  planId: string;
  studentId: string;
  exercises: Tables<"exercise_catalog">[];
}) {
  const boundAction = addWorkoutPlanExerciseAction.bind(null, dayId, planId, studentId);
  const [state, formAction, pending] = useActionState<ActionState, FormData>(boundAction, null);

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-2 text-sm">
      <input type="hidden" name="orderIndex" value={0} />
      <select
        name="exerciseId"
        required
        className="min-w-[160px] flex-1 rounded-md border border-[rgb(var(--border))] bg-transparent px-2 py-1.5"
      >
        <option value="">Exercício</option>
        {exercises.map((ex) => (
          <option key={ex.id} value={ex.id}>
            {ex.name}
          </option>
        ))}
      </select>
      <input
        name="prescribedSets"
        type="number"
        placeholder="Séries"
        className="w-20 rounded-md border border-[rgb(var(--border))] bg-transparent px-2 py-1.5"
      />
      <input
        name="prescribedReps"
        placeholder="Reps"
        className="w-24 rounded-md border border-[rgb(var(--border))] bg-transparent px-2 py-1.5"
      />
      <input
        name="prescribedLoadKg"
        type="number"
        step="0.5"
        placeholder="Carga (kg)"
        className="w-24 rounded-md border border-[rgb(var(--border))] bg-transparent px-2 py-1.5"
      />
      <button
        type="submit"
        disabled={pending}
        className="rounded-md border border-[rgb(var(--border))] px-3 py-1.5 disabled:opacity-60"
      >
        {pending ? "..." : "+ Exercício"}
      </button>
      {state && "error" in state && (
        <p className="w-full text-[rgb(var(--danger))]">{state.error}</p>
      )}
    </form>
  );
}
