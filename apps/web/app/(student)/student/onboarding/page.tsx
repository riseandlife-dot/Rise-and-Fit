"use client";

import { useActionState } from "react";
import { completeOnboardingAction, type ActionState } from "../actions";

export default function StudentOnboardingPage() {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    completeOnboardingAction,
    null,
  );

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-xl font-semibold">Conte um pouco sobre você</h1>
      <form action={formAction} className="space-y-4">
        <Field label="Altura (cm)" name="heightCm" type="number" step="0.1" />
        <Field label="Peso inicial (kg)" name="startingWeightKg" type="number" step="0.1" />
        <Field label="Objetivo principal" name="primaryGoal" />
        <TextArea label="Notas sobre o objetivo" name="goalNotes" />
        <Field label="Nível de atividade" name="activityLevel" placeholder="Sedentário, leve, moderado, intenso" />
        <TextArea label="Restrições médicas / lesões" name="medicalRestrictions" />
        {state && "error" in state && (
          <p className="text-sm text-[rgb(var(--danger))]">{state.error}</p>
        )}
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-md bg-[rgb(var(--primary))] px-3 py-2 font-medium text-[rgb(var(--primary-foreground))] disabled:opacity-60"
        >
          {pending ? "Salvando..." : "Continuar"}
        </button>
      </form>
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  step,
  placeholder,
}: {
  label: string;
  name: string;
  type?: string;
  step?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        step={step}
        placeholder={placeholder}
        className="mt-1 w-full rounded-md border border-[rgb(var(--border))] bg-transparent px-3 py-2"
      />
    </div>
  );
}

function TextArea({ label, name }: { label: string; name: string }) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium">
        {label}
      </label>
      <textarea
        id={name}
        name={name}
        rows={3}
        className="mt-1 w-full rounded-md border border-[rgb(var(--border))] bg-transparent px-3 py-2"
      />
    </div>
  );
}
