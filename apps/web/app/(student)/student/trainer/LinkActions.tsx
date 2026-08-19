"use client";

import { useTransition } from "react";
import { endLinkAction, respondToLinkRequestAction } from "../actions";

export function RespondButtons({ linkId }: { linkId: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <div className="flex gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(() => respondToLinkRequestAction(linkId, "active"))}
        className="rounded-md bg-[rgb(var(--primary))] px-3 py-1.5 text-sm font-medium text-[rgb(var(--primary-foreground))] disabled:opacity-60"
      >
        Aceitar
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(() => respondToLinkRequestAction(linkId, "declined"))}
        className="rounded-md border border-[rgb(var(--border))] px-3 py-1.5 text-sm disabled:opacity-60"
      >
        Recusar
      </button>
    </div>
  );
}

export function EndLinkButton({ linkId }: { linkId: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => startTransition(() => endLinkAction(linkId))}
      className="text-sm text-[rgb(var(--danger))] underline disabled:opacity-60"
    >
      Encerrar vínculo
    </button>
  );
}
