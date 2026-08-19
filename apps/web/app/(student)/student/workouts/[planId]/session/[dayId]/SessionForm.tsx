"use client";

import { useActionState, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { WorkoutExerciseLogInput, WorkoutPlanExerciseWithCatalog } from "@rising-life/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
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
  const [current, setCurrent] = useState(0);
  const [state, formAction, pending] = useActionState<ActionState, FormData>(logSessionAction, null);

  const isLast = current === exercises.length - 1;
  const ex = exercises[current];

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

  if (!ex) return null;

  const rows = logs
    .map((row, index) => ({ row, index }))
    .filter(({ row }) => row.workoutPlanExerciseId === ex.id);

  return (
    <form action={submit} className="space-y-6">
      <div className="space-y-2">
        <p className="text-sm text-[rgb(var(--muted-foreground))]">
          Exercício {current + 1} de {exercises.length}
        </p>
        <ProgressBar value={current + 1} max={exercises.length} />
      </div>

      <Card className="space-y-4">
        <div>
          <h3 className="font-display text-xl font-semibold">{ex.exercise_catalog.name}</h3>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">
            Prescrito: {ex.prescribed_sets ?? "—"}x{ex.prescribed_reps ?? "—"}
            {ex.prescribed_load_kg ? ` · ${ex.prescribed_load_kg}kg` : ""}
          </p>
        </div>
        <div className="space-y-3">
          {rows.map(({ row, index }) => (
            <div key={index} className="flex flex-wrap items-center gap-2">
              <span className="w-16 text-sm text-[rgb(var(--muted-foreground))]">Série {row.setNumber}</span>
              <input
                type="number"
                placeholder="Reps"
                value={row.repsCompleted ?? ""}
                onChange={(e) => updateLog(index, { repsCompleted: e.target.valueAsNumber || undefined })}
                className="w-20 rounded-2xl border border-[rgb(var(--border))] bg-transparent px-3 py-2 text-sm"
              />
              <input
                type="number"
                step="0.5"
                placeholder="Carga (kg)"
                value={row.loadKg ?? ""}
                onChange={(e) => updateLog(index, { loadKg: e.target.valueAsNumber || undefined })}
                className="w-24 rounded-2xl border border-[rgb(var(--border))] bg-transparent px-3 py-2 text-sm"
              />
              <input
                type="number"
                min={0}
                max={10}
                placeholder="Dor (0-10)"
                value={row.painLevel ?? ""}
                onChange={(e) => updateLog(index, { painLevel: e.target.valueAsNumber || undefined })}
                className="w-24 rounded-2xl border border-[rgb(var(--border))] bg-transparent px-3 py-2 text-sm"
              />
            </div>
          ))}
        </div>
      </Card>

      {isLast && (
        <div>
          <label htmlFor="overallNotes" className="block text-sm font-medium">
            Observações gerais da sessão
          </label>
          <textarea
            id="overallNotes"
            name="overallNotes"
            rows={2}
            className="mt-1 w-full rounded-2xl border border-[rgb(var(--border))] bg-transparent px-3.5 py-2.5"
          />
        </div>
      )}

      {state && "error" in state && <p className="text-sm text-[rgb(var(--danger))]">{state.error}</p>}

      <div className="flex gap-3">
        {current > 0 && (
          <Button
            type="button"
            variant="secondary"
            className="flex-1"
            onClick={() => setCurrent((c) => c - 1)}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Anterior
          </Button>
        )}
        {isLast ? (
          <Button type="submit" loading={pending} className="flex-1">
            Concluir sessão
          </Button>
        ) : (
          <Button type="button" className="flex-1" onClick={() => setCurrent((c) => c + 1)}>
            Próximo
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        )}
      </div>
    </form>
  );
}
