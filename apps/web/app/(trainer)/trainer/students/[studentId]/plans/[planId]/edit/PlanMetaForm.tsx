"use client";

import { useTransition } from "react";
import type { WorkoutPlanDetail } from "@rising-life/types";
import { updateWorkoutPlanMetaAction } from "../../../../../actions";

export function PlanMetaForm({ plan, studentId }: { plan: WorkoutPlanDetail; studentId: string }) {
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(() =>
      updateWorkoutPlanMetaAction(plan.id, studentId, {
        title: String(formData.get("title") || ""),
        description: String(formData.get("description") || ""),
        startDate: String(formData.get("startDate") || "") || undefined,
        endDate: String(formData.get("endDate") || "") || undefined,
      }),
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-lg border border-[rgb(var(--border))] p-4">
      <div>
        <label className="block text-sm font-medium">Título</label>
        <input
          name="title"
          defaultValue={plan.title}
          className="mt-1 w-full rounded-md border border-[rgb(var(--border))] bg-transparent px-3 py-2"
        />
      </div>
      <div>
        <label className="block text-sm font-medium">Descrição</label>
        <textarea
          name="description"
          defaultValue={plan.description ?? ""}
          rows={2}
          className="mt-1 w-full rounded-md border border-[rgb(var(--border))] bg-transparent px-3 py-2"
        />
      </div>
      <div className="flex gap-3">
        <div>
          <label className="block text-sm font-medium">Início</label>
          <input
            type="date"
            name="startDate"
            defaultValue={plan.start_date ?? ""}
            className="mt-1 rounded-md border border-[rgb(var(--border))] bg-transparent px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Fim</label>
          <input
            type="date"
            name="endDate"
            defaultValue={plan.end_date ?? ""}
            className="mt-1 rounded-md border border-[rgb(var(--border))] bg-transparent px-3 py-2"
          />
        </div>
      </div>
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-[rgb(var(--primary))] px-3 py-1.5 text-sm font-medium text-[rgb(var(--primary-foreground))] disabled:opacity-60"
      >
        {pending ? "Salvando..." : "Salvar alterações"}
      </button>
    </form>
  );
}
