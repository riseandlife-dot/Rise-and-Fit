"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { endLinkAction, respondToLinkRequestAction } from "../../actions";

export function RespondButtons({ linkId }: { linkId: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <div className="flex gap-2">
      <Button loading={pending} onClick={() => startTransition(() => respondToLinkRequestAction(linkId, "active"))}>
        Aceitar
      </Button>
      <Button
        variant="secondary"
        disabled={pending}
        onClick={() => startTransition(() => respondToLinkRequestAction(linkId, "declined"))}
      >
        Recusar
      </Button>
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
