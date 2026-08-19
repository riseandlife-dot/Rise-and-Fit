"use client";

import { useActionState } from "react";
import { requestStudentLinkAction, type ActionState } from "../actions";

export function RequestLinkForm() {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    requestStudentLinkAction,
    null,
  );

  return (
    <form action={formAction} className="flex items-end gap-3">
      <div className="flex-1">
        <label htmlFor="studentEmail" className="block text-sm font-medium">
          E-mail do aluno
        </label>
        <input
          id="studentEmail"
          name="studentEmail"
          type="email"
          required
          className="mt-1 w-full rounded-md border border-[rgb(var(--border))] bg-transparent px-3 py-2"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-[rgb(var(--primary))] px-3 py-2 text-sm font-medium text-[rgb(var(--primary-foreground))] disabled:opacity-60"
      >
        {pending ? "Enviando..." : "Convidar"}
      </button>
      {state && "error" in state && (
        <p className="text-sm text-[rgb(var(--danger))]">{state.error}</p>
      )}
      {state && "ok" in state && <p className="text-sm text-[rgb(var(--primary))]">Convite enviado!</p>}
    </form>
  );
}
