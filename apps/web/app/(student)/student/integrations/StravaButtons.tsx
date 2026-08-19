"use client";

import { useState, useTransition } from "react";
import { disconnectStravaAction, syncStravaActivitiesAction } from "./actions";

export function SyncButton() {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function onClick() {
    setError(null);
    startTransition(async () => {
      const result = await syncStravaActivitiesAction();
      if (result && "error" in result) setError(result.error);
    });
  }

  return (
    <div>
      <button
        type="button"
        onClick={onClick}
        disabled={pending}
        className="rounded-md bg-[rgb(var(--primary))] px-3 py-1.5 text-sm font-medium text-[rgb(var(--primary-foreground))] disabled:opacity-60"
      >
        {pending ? "Sincronizando..." : "Sincronizar agora"}
      </button>
      {error && <p className="mt-2 text-sm text-[rgb(var(--danger))]">{error}</p>}
    </div>
  );
}

export function DisconnectButton() {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => startTransition(() => disconnectStravaAction())}
      className="rounded-md border border-[rgb(var(--border))] px-3 py-1.5 text-sm disabled:opacity-60"
    >
      {pending ? "Desconectando..." : "Desconectar"}
    </button>
  );
}
