"use client";

import { useActionState } from "react";
import { createMeasurementForStudentAction, type ActionState } from "../../actions";

const FIELDS: Array<{ name: string; label: string }> = [
  { name: "measuredAt", label: "Data" },
  { name: "weightKg", label: "Peso (kg)" },
  { name: "bodyFatPct", label: "% de gordura" },
  { name: "waistCm", label: "Cintura (cm)" },
];

export function AddMeasurementForm({ studentId }: { studentId: string }) {
  const boundAction = createMeasurementForStudentAction.bind(null, studentId);
  const [state, formAction, pending] = useActionState<ActionState, FormData>(boundAction, null);

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-3 text-sm">
      {FIELDS.map((f) => (
        <div key={f.name}>
          <label htmlFor={f.name} className="block text-xs font-medium">
            {f.label}
          </label>
          <input
            id={f.name}
            name={f.name}
            type={f.name === "measuredAt" ? "date" : "number"}
            step={f.name === "measuredAt" ? undefined : "0.1"}
            className="mt-1 w-28 rounded-md border border-[rgb(var(--border))] bg-transparent px-2 py-1.5"
          />
        </div>
      ))}
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-[rgb(var(--primary))] px-3 py-1.5 font-medium text-[rgb(var(--primary-foreground))] disabled:opacity-60"
      >
        {pending ? "Salvando..." : "Registrar avaliação"}
      </button>
      {state && "error" in state && (
        <p className="text-[rgb(var(--danger))]">{state.error}</p>
      )}
    </form>
  );
}
