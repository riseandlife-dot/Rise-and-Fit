"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { createMeasurementAction, type ActionState } from "../../actions";

const FIELDS: Array<{ name: string; label: string }> = [
  { name: "measuredAt", label: "Data" },
  { name: "weightKg", label: "Peso (kg)" },
  { name: "bodyFatPct", label: "% de gordura" },
  { name: "waistCm", label: "Cintura (cm)" },
  { name: "hipCm", label: "Quadril (cm)" },
  { name: "chestCm", label: "Peito (cm)" },
  { name: "armCm", label: "Braço (cm)" },
  { name: "thighCm", label: "Coxa (cm)" },
  { name: "calfCm", label: "Panturrilha (cm)" },
];

export default function NewMeasurementPage() {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    createMeasurementAction,
    null,
  );

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <h1 className="font-display text-2xl font-semibold">Nova medição</h1>
      <form action={formAction} className="space-y-4">
        {FIELDS.map((f) => (
          <div key={f.name}>
            <label htmlFor={f.name} className="block text-sm font-medium">
              {f.label}
            </label>
            <input
              id={f.name}
              name={f.name}
              type={f.name === "measuredAt" ? "date" : "number"}
              step={f.name === "measuredAt" ? undefined : "0.1"}
              className="mt-1 w-full rounded-2xl border border-[rgb(var(--border))] bg-transparent px-3.5 py-2.5"
            />
          </div>
        ))}
        <div>
          <label htmlFor="notes" className="block text-sm font-medium">
            Notas
          </label>
          <textarea
            id="notes"
            name="notes"
            rows={3}
            className="mt-1 w-full rounded-2xl border border-[rgb(var(--border))] bg-transparent px-3.5 py-2.5"
          />
        </div>
        {state && "error" in state && (
          <p className="text-sm text-[rgb(var(--danger))]">{state.error}</p>
        )}
        <Button type="submit" loading={pending} className="w-full">
          {pending ? "Salvando..." : "Salvar medição"}
        </Button>
      </form>
    </div>
  );
}
