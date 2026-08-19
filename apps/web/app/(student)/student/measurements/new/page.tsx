"use client";

import { useActionState } from "react";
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
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-xl font-semibold">Nova medição</h1>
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
              className="mt-1 w-full rounded-md border border-[rgb(var(--border))] bg-transparent px-3 py-2"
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
            className="mt-1 w-full rounded-md border border-[rgb(var(--border))] bg-transparent px-3 py-2"
          />
        </div>
        {state && "error" in state && (
          <p className="text-sm text-[rgb(var(--danger))]">{state.error}</p>
        )}
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-md bg-[rgb(var(--primary))] px-3 py-2 font-medium text-[rgb(var(--primary-foreground))] disabled:opacity-60"
        >
          {pending ? "Salvando..." : "Salvar medição"}
        </button>
      </form>
    </div>
  );
}
