"use client";

import { RefreshCw } from "lucide-react";
import { Button } from "./Button";

export function ErrorState({
  message = "Não conseguimos carregar isso agora.",
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl border border-[rgb(var(--border))] p-8 text-center">
      <p className="text-sm text-[rgb(var(--muted-foreground))]">{message}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Tentar de novo
        </Button>
      )}
    </div>
  );
}
