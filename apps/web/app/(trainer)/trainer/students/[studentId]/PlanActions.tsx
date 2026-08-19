"use client";

import { useTransition } from "react";
import type { WorkoutPlanStatus } from "@rising-life/types";
import { duplicateWorkoutPlanAction, updateWorkoutPlanStatusAction } from "../../actions";

export function PlanActions({
  planId,
  studentId,
  status,
}: {
  planId: string;
  studentId: string;
  status: WorkoutPlanStatus;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex gap-2 text-sm">
      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(() => duplicateWorkoutPlanAction(planId, studentId))}
        className="rounded-md border border-[rgb(var(--border))] px-2 py-1 disabled:opacity-60"
      >
        Duplicar
      </button>
      {status === "draft" && (
        <button
          type="button"
          disabled={pending}
          onClick={() => startTransition(() => updateWorkoutPlanStatusAction(planId, studentId, "active"))}
          className="rounded-md border border-[rgb(var(--border))] px-2 py-1 disabled:opacity-60"
        >
          Ativar
        </button>
      )}
      {status === "active" && (
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            startTransition(() => updateWorkoutPlanStatusAction(planId, studentId, "archived"))
          }
          className="rounded-md border border-[rgb(var(--border))] px-2 py-1 disabled:opacity-60"
        >
          Arquivar
        </button>
      )}
    </div>
  );
}
