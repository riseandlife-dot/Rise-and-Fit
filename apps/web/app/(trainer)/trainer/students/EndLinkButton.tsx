"use client";

import { useTransition } from "react";
import { endLinkAction } from "../actions";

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
