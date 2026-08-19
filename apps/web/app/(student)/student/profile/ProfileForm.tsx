"use client";

import { useActionState } from "react";
import type { Tables } from "@rising-life/types";
import { Button } from "@/components/ui/Button";
import { updateProfileAction, type ActionState } from "../actions";

export function ProfileForm({ profile }: { profile: Tables<"student_profiles"> }) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(updateProfileAction, null);

  return (
    <form action={formAction} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Field label="Altura (cm)" name="heightCm" type="number" step="0.1" defaultValue={profile.height_cm ?? ""} />
        <Field
          label="Peso inicial (kg)"
          name="startingWeightKg"
          type="number"
          step="0.1"
          defaultValue={profile.starting_weight_kg ?? ""}
        />
      </div>
      <Field label="Objetivo principal" name="primaryGoal" defaultValue={profile.primary_goal ?? ""} />
      <Field label="Nível de atividade" name="activityLevel" defaultValue={profile.activity_level ?? ""} />
      <div>
        <label htmlFor="goalNotes" className="block text-sm font-medium">
          Notas sobre o objetivo
        </label>
        <textarea
          id="goalNotes"
          name="goalNotes"
          rows={2}
          defaultValue={profile.goal_notes ?? ""}
          className="mt-1 w-full rounded-2xl border border-[rgb(var(--border))] bg-transparent px-3.5 py-2.5"
        />
      </div>
      <div>
        <label htmlFor="medicalRestrictions" className="block text-sm font-medium">
          Restrições médicas / lesões
        </label>
        <textarea
          id="medicalRestrictions"
          name="medicalRestrictions"
          rows={2}
          defaultValue={profile.medical_restrictions ?? ""}
          className="mt-1 w-full rounded-2xl border border-[rgb(var(--border))] bg-transparent px-3.5 py-2.5"
        />
      </div>
      {state && "error" in state && <p className="text-sm text-[rgb(var(--danger))]">{state.error}</p>}
      {state && "ok" in state && <p className="text-sm text-[rgb(var(--primary))]">Dados atualizados.</p>}
      <Button type="submit" loading={pending}>
        Salvar alterações
      </Button>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  step,
  defaultValue,
}: {
  label: string;
  name: string;
  type?: string;
  step?: string;
  defaultValue?: string | number;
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
        defaultValue={defaultValue}
        className="mt-1 w-full rounded-2xl border border-[rgb(var(--border))] bg-transparent px-3.5 py-2.5"
      />
    </div>
  );
}
