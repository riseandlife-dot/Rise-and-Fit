"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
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
      <Button onClick={onClick} loading={pending}>
        Sincronizar agora
      </Button>
      {error && <p className="mt-2 text-sm text-[rgb(var(--danger))]">{error}</p>}
    </div>
  );
}

export function DisconnectButton() {
  const [pending, startTransition] = useTransition();
  return (
    <Button variant="secondary" loading={pending} onClick={() => startTransition(() => disconnectStravaAction())}>
      Desconectar
    </Button>
  );
}
