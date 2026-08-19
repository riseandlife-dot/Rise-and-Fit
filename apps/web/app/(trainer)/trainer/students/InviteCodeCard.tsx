"use client";

import { useTransition } from "react";
import { regenerateInviteCodeAction } from "../actions";

export function InviteCodeCard({ code }: { code: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex items-center justify-between rounded-lg border border-[rgb(var(--border))] p-4">
      <div>
        <p className="text-xs uppercase opacity-60">Seu código de convite</p>
        <p className="font-mono text-lg tracking-widest">{code}</p>
      </div>
      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(() => regenerateInviteCodeAction())}
        className="rounded-md border border-[rgb(var(--border))] px-3 py-1.5 text-sm disabled:opacity-60"
      >
        {pending ? "Gerando..." : "Gerar novo código"}
      </button>
    </div>
  );
}
