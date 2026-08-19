"use client";

import { useActionState } from "react";
import { completeProfessionalOnboardingAction, type ActionState } from "../actions";

export default function ProfessionalOnboardingPage() {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    completeProfessionalOnboardingAction,
    null,
  );

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-xl font-semibold">Complete seu perfil profissional</h1>
      <form action={formAction} className="space-y-4">
        <div>
          <label htmlFor="bio" className="block text-sm font-medium">
            Bio
          </label>
          <textarea
            id="bio"
            name="bio"
            rows={3}
            className="mt-1 w-full rounded-md border border-[rgb(var(--border))] bg-transparent px-3 py-2"
          />
        </div>
        <div>
          <label htmlFor="certifications" className="block text-sm font-medium">
            Certificações
          </label>
          <textarea
            id="certifications"
            name="certifications"
            rows={2}
            className="mt-1 w-full rounded-md border border-[rgb(var(--border))] bg-transparent px-3 py-2"
          />
        </div>
        <div>
          <label htmlFor="registrationNumber" className="block text-sm font-medium">
            Registro profissional (CREF)
          </label>
          <input
            id="registrationNumber"
            name="registrationNumber"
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
          {pending ? "Salvando..." : "Continuar"}
        </button>
      </form>
    </div>
  );
}
