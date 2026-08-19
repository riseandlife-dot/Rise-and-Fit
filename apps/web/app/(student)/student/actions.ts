"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  bodyMeasurementSchema,
  redeemInviteCodeSchema,
  studentOnboardingSchema,
  workoutSessionInputSchema,
} from "@rising-life/types";
import {
  createBodyMeasurement,
  endLink,
  logWorkoutSession,
  redeemInviteCode,
  respondToLinkRequest,
  updateMyStudentProfile,
} from "@rising-life/data";
import { createClient } from "@/lib/supabase/server";
import { emptyStringsToUndefined } from "@/lib/formData";

export type ActionState = { error: string } | { ok: true } | null;

export async function completeOnboardingAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = studentOnboardingSchema.safeParse(emptyStringsToUndefined(Object.fromEntries(formData)));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };

  const supabase = await createClient();
  await updateMyStudentProfile(supabase, parsed.data);
  redirect("/student/dashboard");
}

export async function updateProfileAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = studentOnboardingSchema.safeParse(emptyStringsToUndefined(Object.fromEntries(formData)));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };

  const supabase = await createClient();
  await updateMyStudentProfile(supabase, parsed.data);
  revalidatePath("/student/profile");
  return { ok: true };
}

export async function createMeasurementAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "Não autenticado" };

  const parsed = bodyMeasurementSchema.safeParse({
    studentId: auth.user.id,
    ...emptyStringsToUndefined(Object.fromEntries(formData)),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };

  await createBodyMeasurement(supabase, parsed.data);
  revalidatePath("/student/evolution");
  revalidatePath("/student/dashboard");
  redirect("/student/evolution");
}

export async function redeemInviteCodeAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = redeemInviteCodeSchema.safeParse({ code: formData.get("code") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Código inválido" };

  const supabase = await createClient();
  try {
    await redeemInviteCode(supabase, parsed.data.code);
  } catch {
    return { error: "Código inválido ou já utilizado" };
  }
  revalidatePath("/student/profile/trainer");
  return { ok: true };
}

export async function respondToLinkRequestAction(linkId: string, decision: "active" | "declined") {
  const supabase = await createClient();
  await respondToLinkRequest(supabase, linkId, decision);
  revalidatePath("/student/profile/trainer");
}

export async function endLinkAction(linkId: string) {
  const supabase = await createClient();
  await endLink(supabase, linkId);
  revalidatePath("/student/profile/trainer");
}

export async function logSessionAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const raw = JSON.parse(String(formData.get("payload")));
  const parsed = workoutSessionInputSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };

  const supabase = await createClient();
  await logWorkoutSession(supabase, parsed.data);
  revalidatePath("/student/workouts/history");
  redirect("/student/workouts/history");
}
