"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Plus, Scale } from "lucide-react";
import type { Tables } from "@rising-life/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { MetricCard } from "@/components/ui/MetricCard";
import { WeightChart } from "@/components/WeightChart";

type Measurement = Tables<"body_measurements">;

const WINDOWS = [
  { days: 7, label: "7 dias" },
  { days: 30, label: "30 dias" },
  { days: 90, label: "90 dias" },
];

export function EvolutionView({ measurements }: { measurements: Measurement[] }) {
  const [windowDays, setWindowDays] = useState(30);

  const { filtered, latest, delta, windowLabel } = useMemo(() => {
    const windowLabel = WINDOWS.find((w) => w.days === windowDays)?.label ?? `${windowDays} dias`;
    if (measurements.length === 0) {
      return { filtered: [], latest: undefined, delta: undefined, windowLabel };
    }

    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - windowDays);

    const filtered = measurements.filter((m) => new Date(m.measured_at) >= cutoff);
    const latest = measurements[measurements.length - 1];
    const baseline =
      [...measurements].reverse().find((m) => new Date(m.measured_at) < cutoff) ?? measurements[0];

    const delta =
      latest?.weight_kg != null && baseline?.weight_kg != null
        ? latest.weight_kg - baseline.weight_kg
        : undefined;

    return { filtered, latest, delta, windowLabel };
  }, [measurements, windowDays]);

  if (measurements.length === 0) {
    return (
      <EmptyState
        icon={<Scale className="h-6 w-6" aria-hidden="true" />}
        title="Sua evolução vai começar aqui"
        description="Registre sua primeira medição para acompanhar peso e outras métricas ao longo do tempo."
        action={
          <Link href="/student/evolution/new">
            <Button>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Registrar medição
            </Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3">
        <MetricCard
          label="Peso atual"
          value={latest?.weight_kg != null ? latest.weight_kg.toString() : "—"}
          unit="kg"
        />
        <MetricCard
          label="Variação"
          value={delta != null ? `${delta > 0 ? "+" : ""}${delta.toFixed(1)}` : "—"}
          unit="kg"
          delta={delta}
          deltaLabel={delta != null ? `nos últimos ${windowLabel}` : undefined}
        />
      </div>

      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium text-[rgb(var(--muted-foreground))]">Peso ao longo do tempo</h2>
          <div className="flex gap-2">
            {WINDOWS.map((w) => (
              <Chip key={w.days} active={windowDays === w.days} onClick={() => setWindowDays(w.days)}>
                {w.label}
              </Chip>
            ))}
          </div>
        </div>
        <WeightChart points={filtered} />
      </Card>

      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium uppercase tracking-wide text-[rgb(var(--muted-foreground))]">
          Histórico
        </h2>
        <Link href="/student/evolution/new">
          <Button variant="secondary" className="px-3 py-2 text-xs">
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Nova medição
          </Button>
        </Link>
      </div>

      <ul className="space-y-2">
        {[...measurements].reverse().map((m) => (
          <li key={m.id}>
            <Card className="flex items-center justify-between">
              <div>
                <p className="font-medium">{m.measured_at}</p>
                {m.notes && <p className="text-sm text-[rgb(var(--muted-foreground))]">{m.notes}</p>}
              </div>
              <div className="text-right text-sm text-[rgb(var(--muted-foreground))]">
                {m.weight_kg != null && (
                  <p className="font-display text-base font-semibold text-[rgb(var(--foreground))]">
                    {m.weight_kg} kg
                  </p>
                )}
                {m.waist_cm != null && <p>Cintura {m.waist_cm} cm</p>}
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
