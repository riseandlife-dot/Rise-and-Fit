"use client";

import { useTransition } from "react";
import { deleteWorkoutPlanDayAction, deleteWorkoutPlanExerciseAction } from "../../../../../actions";

export function DeleteDayButton({
  dayId,
  planId,
  studentId,
}: {
  dayId: string;
  planId: string;
  studentId: string;
}) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => startTransition(() => deleteWorkoutPlanDayAction(dayId, planId, studentId))}
      className="text-sm text-[rgb(var(--danger))] underline disabled:opacity-60"
    >
      Remover dia
    </button>
  );
}

export function DeleteExerciseButton({
  exerciseRowId,
  planId,
  studentId,
}: {
  exerciseRowId: string;
  planId: string;
  studentId: string;
}) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(() => deleteWorkoutPlanExerciseAction(exerciseRowId, planId, studentId))
      }
      className="text-xs text-[rgb(var(--danger))] underline disabled:opacity-60"
    >
      remover
    </button>
  );
}
