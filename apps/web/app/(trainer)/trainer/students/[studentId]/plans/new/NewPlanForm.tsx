"use client";

import { useActionState, useState } from "react";
import type { Tables, WorkoutPlanDayInput, WorkoutPlanExerciseInput } from "@rising-life/types";
import { createWorkoutPlanAction, type ActionState } from "../../../../actions";

type DayDraft = WorkoutPlanDayInput;

function emptyExercise(orderIndex: number): WorkoutPlanExerciseInput {
  return { exerciseId: "", orderIndex, prescribedSets: 3, prescribedReps: "10" };
}

function emptyDay(orderIndex: number): DayDraft {
  return { orderIndex, label: `Dia ${orderIndex + 1}`, exercises: [emptyExercise(0)] };
}

export function NewPlanForm({
  studentId,
  exercises,
}: {
  studentId: string;
  exercises: Tables<"exercise_catalog">[];
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [days, setDays] = useState<DayDraft[]>([emptyDay(0)]);
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    createWorkoutPlanAction,
    null,
  );

  function updateDay(index: number, patch: Partial<DayDraft>) {
    setDays((prev) => prev.map((d, i) => (i === index ? { ...d, ...patch } : d)));
  }

  function addDay() {
    setDays((prev) => [...prev, emptyDay(prev.length)]);
  }

  function removeDay(index: number) {
    setDays((prev) => prev.filter((_, i) => i !== index));
  }

  function addExercise(dayIndex: number) {
    setDays((prev) =>
      prev.map((d, i) =>
        i === dayIndex ? { ...d, exercises: [...d.exercises, emptyExercise(d.exercises.length)] } : d,
      ),
    );
  }

  function updateExercise(dayIndex: number, exIndex: number, patch: Partial<WorkoutPlanExerciseInput>) {
    setDays((prev) =>
      prev.map((d, i) =>
        i === dayIndex
          ? { ...d, exercises: d.exercises.map((e, j) => (j === exIndex ? { ...e, ...patch } : e)) }
          : d,
      ),
    );
  }

  function removeExercise(dayIndex: number, exIndex: number) {
    setDays((prev) =>
      prev.map((d, i) =>
        i === dayIndex ? { ...d, exercises: d.exercises.filter((_, j) => j !== exIndex) } : d,
      ),
    );
  }

  function submit(formData: FormData) {
    formData.set(
      "payload",
      JSON.stringify({ studentId, title, description: description || undefined, days }),
    );
    return formAction(formData);
  }

  return (
    <form action={submit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium">Título do treino</label>
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mt-1 w-full rounded-md border border-[rgb(var(--border))] bg-transparent px-3 py-2"
        />
      </div>
      <div>
        <label className="block text-sm font-medium">Descrição</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          className="mt-1 w-full rounded-md border border-[rgb(var(--border))] bg-transparent px-3 py-2"
        />
      </div>

      {days.map((day, dayIndex) => (
        <div key={dayIndex} className="space-y-3 rounded-lg border border-[rgb(var(--border))] p-4">
          <div className="flex items-center gap-3">
            <input
              value={day.label}
              onChange={(e) => updateDay(dayIndex, { label: e.target.value })}
              className="flex-1 rounded-md border border-[rgb(var(--border))] bg-transparent px-3 py-2 font-medium"
            />
            {days.length > 1 && (
              <button
                type="button"
                onClick={() => removeDay(dayIndex)}
                className="text-sm text-[rgb(var(--danger))] underline"
              >
                Remover dia
              </button>
            )}
          </div>

          {day.exercises.map((ex, exIndex) => (
            <div key={exIndex} className="flex flex-wrap items-center gap-2 text-sm">
              <select
                required
                value={ex.exerciseId}
                onChange={(e) => updateExercise(dayIndex, exIndex, { exerciseId: e.target.value })}
                className="min-w-[180px] flex-1 rounded-md border border-[rgb(var(--border))] bg-transparent px-2 py-1.5"
              >
                <option value="">Selecione um exercício</option>
                {exercises.map((ex2) => (
                  <option key={ex2.id} value={ex2.id}>
                    {ex2.name}
                  </option>
                ))}
              </select>
              <input
                type="number"
                placeholder="Séries"
                value={ex.prescribedSets ?? ""}
                onChange={(e) =>
                  updateExercise(dayIndex, exIndex, { prescribedSets: e.target.valueAsNumber || undefined })
                }
                className="w-20 rounded-md border border-[rgb(var(--border))] bg-transparent px-2 py-1.5"
              />
              <input
                placeholder="Reps (ex: 8-12)"
                value={ex.prescribedReps ?? ""}
                onChange={(e) => updateExercise(dayIndex, exIndex, { prescribedReps: e.target.value })}
                className="w-28 rounded-md border border-[rgb(var(--border))] bg-transparent px-2 py-1.5"
              />
              <input
                type="number"
                step="0.5"
                placeholder="Carga (kg)"
                value={ex.prescribedLoadKg ?? ""}
                onChange={(e) =>
                  updateExercise(dayIndex, exIndex, { prescribedLoadKg: e.target.valueAsNumber || undefined })
                }
                className="w-24 rounded-md border border-[rgb(var(--border))] bg-transparent px-2 py-1.5"
              />
              <button
                type="button"
                onClick={() => removeExercise(dayIndex, exIndex)}
                className="text-[rgb(var(--danger))] underline"
              >
                Remover
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={() => addExercise(dayIndex)}
            className="text-sm underline"
          >
            + Adicionar exercício
          </button>
        </div>
      ))}

      <button type="button" onClick={addDay} className="text-sm underline">
        + Adicionar dia
      </button>

      {state && "error" in state && (
        <p className="text-sm text-[rgb(var(--danger))]">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-[rgb(var(--primary))] px-3 py-2 font-medium text-[rgb(var(--primary-foreground))] disabled:opacity-60"
      >
        {pending ? "Criando..." : "Criar treino"}
      </button>
    </form>
  );
}
