"use client";

import { useActionState } from "react";
import { redeemInviteCodeAction, type ActionState } from "../actions";

export function RedeemCodeForm() {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    redeemInviteCodeAction,
    null,
  );

  return (
    <form action={formAction} className="flex items-end gap-3">
      <div className="flex-1">
        <label htmlFor="code" className="block text-sm font-medium">
          Código do personal
        </label>
        <input
          id="code"
          name="code"
          required
          placeholder="Ex: A1B2C3D4"
          className="mt-1 w-full rounded-md border border-[rgb(var(--border))] bg-transparent px-3 py-2 uppercase"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-[rgb(var(--primary))] px-3 py-2 text-sm font-medium text-[rgb(var(--primary-foreground))] disabled:opacity-60"
      >
        {pending ? "Vinculando..." : "Vincular"}
      </button>
      {state && "error" in state && (
        <p className="text-sm text-[rgb(var(--danger))]">{state.error}</p>
      )}
      {state && "ok" in state && <p className="text-sm text-[rgb(var(--primary))]">Vinculado!</p>}
    </form>
  );
}
