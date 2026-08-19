"use client";

import { useActionState, useState } from "react";
import type { WorkoutExerciseLogInput, WorkoutPlanExerciseWithCatalog } from "@rising-life/types";
import { logSessionAction, type ActionState } from "../../../../actions";

type SetRow = WorkoutExerciseLogInput;

function initialLogsFor(exercises: WorkoutPlanExerciseWithCatalog[]): SetRow[] {
  return exercises.flatMap((ex) =>
    Array.from({ length: ex.prescribed_sets ?? 1 }, (_, i) => ({
      workoutPlanExerciseId: ex.id,
      exerciseId: ex.exercise_id,
      setNumber: i + 1,
      repsCompleted: undefined,
      loadKg: ex.prescribed_load_kg ?? undefined,
      painLevel: undefined,
      notes: undefined,
    })),
  );
}

export function SessionForm({
  planId,
  dayId,
  exercises,
}: {
  planId: string;
  dayId: string;
  exercises: WorkoutPlanExerciseWithCatalog[];
}) {
  const [logs, setLogs] = useState<SetRow[]>(() => initialLogsFor(exercises));
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    logSessionAction,
    null,
  );

  function updateLog(index: number, patch: Partial<SetRow>) {
    setLogs((prev) => prev.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }

  function submit(formData: FormData) {
    const overallNotes = formData.get("overallNotes");
    formData.set(
      "payload",
      JSON.stringify({
        workoutPlanId: planId,
        workoutPlanDayId: dayId,
        overallNotes: overallNotes ? String(overallNotes) : undefined,
        logs,
      }),
    );
    return formAction(formData);
  }

  return (
    <form action={submit} className="space-y-6">
      {exercises.map((ex) => {
        const rows = logs
          .map((row, index) => ({ row, index }))
          .filter(({ row }) => row.workoutPlanExerciseId === ex.id);

        return (
          <div key={ex.id} className="rounded-lg border border-[rgb(var(--border))] p-4">
            <h3 className="font-medium">{ex.exercise_catalog.name}</h3>
            <p className="text-xs opacity-60">
              Prescrito: {ex.prescribed_sets ?? "—"}x{ex.prescribed_reps ?? "—"}
              {ex.prescribed_load_kg ? ` · ${ex.prescribed_load_kg}kg` : ""}
            </p>
            <div className="mt-3 space-y-2">
              {rows.map(({ row, index }) => (
                <div key={index} className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="w-16 opacity-70">Série {row.setNumber}</span>
                  <input
                    type="number"
                    placeholder="Reps"
                    value={row.repsCompleted ?? ""}
                    onChange={(e) =>
                      updateLog(index, { repsCompleted: e.target.valueAsNumber || undefined })
                    }
                    className="w-20 rounded-md border border-[rgb(var(--border))] bg-transparent px-2 py-1"
                  />
                  <input
                    type="number"
                    step="0.5"
                    placeholder="Carga (kg)"
                    value={row.loadKg ?? ""}
                    onChange={(e) => updateLog(index, { loadKg: e.target.valueAsNumber || undefined })}
                    className="w-24 rounded-md border border-[rgb(var(--border))] bg-transparent px-2 py-1"
                  />
                  <input
                    type="number"
                    min={0}
                    max={10}
                    placeholder="Dor (0-10)"
                    value={row.painLevel ?? ""}
                    onChange={(e) => updateLog(index, { painLevel: e.target.valueAsNumber || undefined })}
                    className="w-24 rounded-md border border-[rgb(var(--border))] bg-transparent px-2 py-1"
                  />
                </div>
              ))}
            </div>
          </div>
        );
      })}

      <div>
        <label htmlFor="overallNotes" className="block text-sm font-medium">
          Observações gerais da sessão
        </label>
        <textarea
          id="overallNotes"
          name="overallNotes"
          rows={2}
          className="mt-1 w-full rounded-md border border-[rgb(var(--border))] bg-transparent px-3 py-2"
        />
      </div>

      {state && "error" in state && (
        <p className="text-sm text-[rgb(var(--danger))]">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-[rgb(var(--primary))] px-3 py-2 font-medium text-[rgb(var(--primary-foreground))] disabled:opacity-60"
      >
        {pending ? "Salvando..." : "Concluir sessão"}
      </button>
    </form>
  );
}
