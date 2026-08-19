"use client";

import { useActionState } from "react";
import type { ActionState } from "../actions";

export function SignUpForm({
  action,
  title,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  title: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);

  return (
    <form action={formAction} className="space-y-4">
      <h2 className="text-center text-lg font-medium">{title}</h2>
      <div>
        <label htmlFor="fullName" className="block text-sm font-medium">
          Nome completo
        </label>
        <input
          id="fullName"
          name="fullName"
          required
          className="mt-1 w-full rounded-md border border-[rgb(var(--border))] bg-transparent px-3 py-2"
        />
      </div>
      <div>
        <label htmlFor="email" className="block text-sm font-medium">
          E-mail
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className="mt-1 w-full rounded-md border border-[rgb(var(--border))] bg-transparent px-3 py-2"
        />
      </div>
      <div>
        <label htmlFor="password" className="block text-sm font-medium">
          Senha
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          className="mt-1 w-full rounded-md border border-[rgb(var(--border))] bg-transparent px-3 py-2"
        />
      </div>
      {state?.error && <p className="text-sm text-[rgb(var(--danger))]">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-[rgb(var(--primary))] px-3 py-2 font-medium text-[rgb(var(--primary-foreground))] disabled:opacity-60"
      >
        {pending ? "Criando conta..." : "Criar conta"}
      </button>
    </form>
  );
}
