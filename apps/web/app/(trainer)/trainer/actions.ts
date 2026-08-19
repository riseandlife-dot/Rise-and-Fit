"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  bodyMeasurementSchema,
  exerciseCatalogInputSchema,
  professionalOnboardingSchema,
  requestStudentLinkSchema,
  workoutPlanDayInputSchema,
  workoutPlanExerciseInputSchema,
  workoutPlanInputSchema,
} from "@rising-life/types";
import {
  addWorkoutPlanDay,
  addWorkoutPlanExercise,
  createBodyMeasurement,
  createExercise,
  createWorkoutPlan,
  deleteWorkoutPlanDay,
  deleteWorkoutPlanExercise,
  duplicateWorkoutPlan,
  endLink,
  regenerateInviteCode,
  requestStudentLink,
  updateMyProfessionalProfile,
  updateWorkoutPlanMeta,
  updateWorkoutPlanStatus,
} from "@rising-life/data";
import { createClient } from "@/lib/supabase/server";
import { emptyStringsToUndefined } from "@/lib/formData";

export type ActionState = { error: string } | { ok: true } | null;

export async function completeProfessionalOnboardingAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = professionalOnboardingSchema.safeParse(
    emptyStringsToUndefined(Object.fromEntries(formData)),
  );
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };

  const supabase = await createClient();
  await updateMyProfessionalProfile(supabase, parsed.data);
  redirect("/trainer/students");
}

export async function requestStudentLinkAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = requestStudentLinkSchema.safeParse({ studentEmail: formData.get("studentEmail") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "E-mail inválido" };

  const supabase = await createClient();
  try {
    await requestStudentLink(supabase, parsed.data.studentEmail);
  } catch {
    return { error: "Aluno não encontrado ou já vinculado" };
  }
  revalidatePath("/trainer/students");
  return { ok: true };
}

export async function endLinkAction(linkId: string) {
  const supabase = await createClient();
  await endLink(supabase, linkId);
  revalidatePath("/trainer/students");
}

export async function regenerateInviteCodeAction() {
  const supabase = await createClient();
  await regenerateInviteCode(supabase);
  revalidatePath("/trainer/students");
}

export async function createExerciseAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = exerciseCatalogInputSchema.safeParse({
    name: formData.get("name"),
    muscleGroup: formData.get("muscleGroup") || undefined,
    equipment: formData.get("equipment") || undefined,
    videoUrl: formData.get("videoUrl") || undefined,
    description: formData.get("description") || undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };

  const supabase = await createClient();
  await createExercise(supabase, parsed.data);
  revalidatePath("/trainer/exercises");
  return { ok: true };
}

export async function createMeasurementForStudentAction(
  studentId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = bodyMeasurementSchema.safeParse({
    studentId,
    ...emptyStringsToUndefined(Object.fromEntries(formData)),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };

  const supabase = await createClient();
  await createBodyMeasurement(supabase, parsed.data);
  revalidatePath(`/trainer/students/${studentId}`);
  return { ok: true };
}

export async function createWorkoutPlanAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const raw = JSON.parse(String(formData.get("payload")));
  const parsed = workoutPlanInputSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };

  const supabase = await createClient();
  const plan = await createWorkoutPlan(supabase, parsed.data);
  revalidatePath(`/trainer/students/${parsed.data.studentId}`);
  redirect(`/trainer/students/${parsed.data.studentId}/plans/${plan.id}/edit`);
}

export async function duplicateWorkoutPlanAction(planId: string, studentId: string) {
  const supabase = await createClient();
  await duplicateWorkoutPlan(supabase, planId);
  revalidatePath(`/trainer/students/${studentId}`);
}

export async function updateWorkoutPlanMetaAction(
  planId: string,
  studentId: string,
  input: { title?: string; description?: string; startDate?: string; endDate?: string },
) {
  const supabase = await createClient();
  await updateWorkoutPlanMeta(supabase, planId, input);
  revalidatePath(`/trainer/students/${studentId}/plans/${planId}/edit`);
}

export async function addWorkoutPlanDayAction(
  planId: string,
  studentId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = workoutPlanDayInputSchema
    .pick({ orderIndex: true, label: true, notes: true })
    .safeParse(emptyStringsToUndefined(Object.fromEntries(formData)));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };

  const supabase = await createClient();
  await addWorkoutPlanDay(supabase, planId, parsed.data);
  revalidatePath(`/trainer/students/${studentId}/plans/${planId}/edit`);
  return { ok: true };
}

export async function deleteWorkoutPlanDayAction(dayId: string, planId: string, studentId: string) {
  const supabase = await createClient();
  await deleteWorkoutPlanDay(supabase, dayId);
  revalidatePath(`/trainer/students/${studentId}/plans/${planId}/edit`);
}

export async function addWorkoutPlanExerciseAction(
  dayId: string,
  planId: string,
  studentId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = workoutPlanExerciseInputSchema.safeParse(
    emptyStringsToUndefined(Object.fromEntries(formData)),
  );
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };

  const supabase = await createClient();
  await addWorkoutPlanExercise(supabase, dayId, parsed.data);
  revalidatePath(`/trainer/students/${studentId}/plans/${planId}/edit`);
  return { ok: true };
}

export async function deleteWorkoutPlanExerciseAction(
  exerciseRowId: string,
  planId: string,
  studentId: string,
) {
  const supabase = await createClient();
  await deleteWorkoutPlanExercise(supabase, exerciseRowId);
  revalidatePath(`/trainer/students/${studentId}/plans/${planId}/edit`);
}

export async function updateWorkoutPlanStatusAction(
  planId: string,
  studentId: string,
  status: "draft" | "active" | "archived",
) {
  const supabase = await createClient();
  await updateWorkoutPlanStatus(supabase, planId, status);
  revalidatePath(`/trainer/students/${studentId}`);
}
