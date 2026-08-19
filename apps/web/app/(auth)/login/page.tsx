"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction } from "../actions";

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(loginAction, null);

  return (
    <form action={formAction} className="space-y-4">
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
          className="mt-1 w-full rounded-md border border-[rgb(var(--border))] bg-transparent px-3 py-2"
        />
      </div>
      {state?.error && <p className="text-sm text-[rgb(var(--danger))]">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-[rgb(var(--primary))] px-3 py-2 font-medium text-[rgb(var(--primary-foreground))] disabled:opacity-60"
      >
        {pending ? "Entrando..." : "Entrar"}
      </button>
      <p className="text-center text-sm">
        Novo por aqui?{" "}
        <Link href="/signup/student" className="underline">
          Sou aluno
        </Link>{" "}
        ·{" "}
        <Link href="/signup/professional" className="underline">
          Sou personal
        </Link>
      </p>
    </form>
  );
}
