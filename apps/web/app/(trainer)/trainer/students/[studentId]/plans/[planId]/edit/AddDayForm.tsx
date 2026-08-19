"use client";

import { useActionState } from "react";
import { addWorkoutPlanDayAction, type ActionState } from "../../../../../actions";

export function AddDayForm({
  planId,
  studentId,
  nextOrderIndex,
}: {
  planId: string;
  studentId: string;
  nextOrderIndex: number;
}) {
  const boundAction = addWorkoutPlanDayAction.bind(null, planId, studentId);
  const [state, formAction, pending] = useActionState<ActionState, FormData>(boundAction, null);

  return (
    <form action={formAction} className="flex items-end gap-3">
      <input type="hidden" name="orderIndex" value={nextOrderIndex} />
      <div className="flex-1">
        <label className="block text-sm font-medium">Novo dia</label>
        <input
          name="label"
          required
          placeholder={`Dia ${nextOrderIndex + 1}`}
          className="mt-1 w-full rounded-md border border-[rgb(var(--border))] bg-transparent px-3 py-2"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="rounded-md border border-[rgb(var(--border))] px-3 py-2 text-sm disabled:opacity-60"
      >
        {pending ? "Adicionando..." : "+ Adicionar dia"}
      </button>
      {state && "error" in state && (
        <p className="text-sm text-[rgb(var(--danger))]">{state.error}</p>
      )}
    </form>
  );
}
