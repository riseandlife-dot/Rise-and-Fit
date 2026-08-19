"use client";

import { useActionState } from "react";
import { createExerciseAction, type ActionState } from "../actions";

export function NewExerciseForm() {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    createExerciseAction,
    null,
  );

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-3 rounded-lg border border-[rgb(var(--border))] p-4 text-sm">
      <div className="flex-1">
        <label className="block text-xs font-medium">Nome</label>
        <input
          name="name"
          required
          className="mt-1 w-full rounded-md border border-[rgb(var(--border))] bg-transparent px-2 py-1.5"
        />
      </div>
      <div>
        <label className="block text-xs font-medium">Grupo muscular</label>
        <input
          name="muscleGroup"
          className="mt-1 w-32 rounded-md border border-[rgb(var(--border))] bg-transparent px-2 py-1.5"
        />
      </div>
      <div>
        <label className="block text-xs font-medium">Equipamento</label>
        <input
          name="equipment"
          className="mt-1 w-32 rounded-md border border-[rgb(var(--border))] bg-transparent px-2 py-1.5"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-[rgb(var(--primary))] px-3 py-1.5 font-medium text-[rgb(var(--primary-foreground))] disabled:opacity-60"
      >
        {pending ? "Salvando..." : "+ Adicionar"}
      </button>
      {state && "error" in state && (
        <p className="w-full text-[rgb(var(--danger))]">{state.error}</p>
      )}
    </form>
  );
}
