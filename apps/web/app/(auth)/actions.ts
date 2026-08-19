"use server";

import { redirect } from "next/navigation";
import {
  loginSchema,
  studentSignUpSchema,
  professionalSignUpSchema,
} from "@rising-life/types";
import { createClient } from "@/lib/supabase/server";

export type ActionState = { error: string } | null;

export async function signUpStudentAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = studentSignUpSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { data: { role: "student", full_name: parsed.data.fullName } },
  });
  if (error) return { error: error.message };

  redirect("/confirm-email");
}

export async function signUpProfessionalAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = professionalSignUpSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { data: { role: "professional", full_name: parsed.data.fullName } },
  });
  if (error) return { error: error.message };

  redirect("/confirm-email");
}

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: "E-mail ou senha inválidos" };

  redirect("/");
}

export async function logoutAction() {
  "use server";
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
