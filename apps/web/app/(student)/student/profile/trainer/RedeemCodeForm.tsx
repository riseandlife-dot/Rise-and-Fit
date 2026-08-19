"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { redeemInviteCodeAction, type ActionState } from "../../actions";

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
          className="mt-1 w-full rounded-2xl border border-[rgb(var(--border))] bg-transparent px-3.5 py-2.5 uppercase"
        />
      </div>
      <Button type="submit" loading={pending}>
        Vincular
      </Button>
      {state && "error" in state && (
        <p className="text-sm text-[rgb(var(--danger))]">{state.error}</p>
      )}
      {state && "ok" in state && <p className="text-sm text-[rgb(var(--primary))]">Vinculado!</p>}
    </form>
  );
}
