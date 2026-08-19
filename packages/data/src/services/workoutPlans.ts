import type { RisingLifeClient } from "../client";
import type { WorkoutPlanDetail, WorkoutPlanInput } from "@rising-life/types";

const PLAN_DETAIL_SELECT =
  "*, workout_plan_days(*, workout_plan_exercises(*, exercise_catalog(*)))";

export async function getAssignedWorkoutPlans(client: RisingLifeClient, studentId: string) {
  const { data, error } = await client
    .from("workout_plans")
    .select("*")
    .eq("student_id", studentId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function getWorkoutPlanDetail(
  client: RisingLifeClient,
  planId: string,
): Promise<WorkoutPlanDetail> {
  const { data, error } = await client
    .from("workout_plans")
    .select<typeof PLAN_DETAIL_SELECT, WorkoutPlanDetail>(PLAN_DETAIL_SELECT)
    .eq("id", planId)
    .order("order_index", { referencedTable: "workout_plan_days", ascending: true })
    .order("order_index", {
      referencedTable: "workout_plan_days.workout_plan_exercises",
      ascending: true,
    })
    .single();
  if (error) throw error;
  return data;
}

/**
 * Creates a plan together with its days and prescribed exercises.
 * Note: this issues sequential inserts, not a single DB transaction — if a
 * later step fails, earlier rows are left committed. Acceptable for Phase 1
 * (a professional can just delete a broken draft and retry); revisit as a
 * SECURITY DEFINER RPC if atomicity becomes important.
 */
export async function createWorkoutPlan(client: RisingLifeClient, input: WorkoutPlanInput) {
  const { data: plan, error: planError } = await client
    .from("workout_plans")
    .insert({
      student_id: input.studentId,
      title: input.title,
      description: input.description,
      status: input.status,
      start_date: input.startDate,
      end_date: input.endDate,
    })
    .select()
    .single();
  if (planError) throw planError;

  for (const day of input.days) {
    const { data: planDay, error: dayError } = await client
      .from("workout_plan_days")
      .insert({
        workout_plan_id: plan.id,
        order_index: day.orderIndex,
        label: day.label,
        notes: day.notes,
      })
      .select()
      .single();
    if (dayError) throw dayError;

    if (day.exercises.length > 0) {
      const { error: exercisesError } = await client.from("workout_plan_exercises").insert(
        day.exercises.map((ex) => ({
          workout_plan_day_id: planDay.id,
          exercise_id: ex.exerciseId,
          order_index: ex.orderIndex,
          prescribed_sets: ex.prescribedSets,
          prescribed_reps: ex.prescribedReps,
          prescribed_load_kg: ex.prescribedLoadKg,
          prescribed_rest_seconds: ex.prescribedRestSeconds,
          notes: ex.notes,
        })),
      );
      if (exercisesError) throw exercisesError;
    }
  }

  return getWorkoutPlanDetail(client, plan.id);
}

export async function updateWorkoutPlanStatus(
  client: RisingLifeClient,
  planId: string,
  status: "draft" | "active" | "archived",
) {
  const { data, error } = await client
    .from("workout_plans")
    .update({ status })
    .eq("id", planId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateWorkoutPlanMeta(
  client: RisingLifeClient,
  planId: string,
  input: { title?: string; description?: string; startDate?: string; endDate?: string },
) {
  const { data, error } = await client
    .from("workout_plans")
    .update({
      title: input.title,
      description: input.description,
      start_date: input.startDate,
      end_date: input.endDate,
    })
    .eq("id", planId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function addWorkoutPlanDay(
  client: RisingLifeClient,
  planId: string,
  day: { orderIndex: number; label: string; notes?: string },
) {
  const { data, error } = await client
    .from("workout_plan_days")
    .insert({
      workout_plan_id: planId,
      order_index: day.orderIndex,
      label: day.label,
      notes: day.notes,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteWorkoutPlanDay(client: RisingLifeClient, dayId: string) {
  const { error } = await client.from("workout_plan_days").delete().eq("id", dayId);
  if (error) throw error;
}

export async function addWorkoutPlanExercise(
  client: RisingLifeClient,
  dayId: string,
  exercise: {
    exerciseId: string;
    orderIndex: number;
    prescribedSets?: number;
    prescribedReps?: string;
    prescribedLoadKg?: number;
    prescribedRestSeconds?: number;
    notes?: string;
  },
) {
  const { data, error } = await client
    .from("workout_plan_exercises")
    .insert({
      workout_plan_day_id: dayId,
      exercise_id: exercise.exerciseId,
      order_index: exercise.orderIndex,
      prescribed_sets: exercise.prescribedSets,
      prescribed_reps: exercise.prescribedReps,
      prescribed_load_kg: exercise.prescribedLoadKg,
      prescribed_rest_seconds: exercise.prescribedRestSeconds,
      notes: exercise.notes,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteWorkoutPlanExercise(client: RisingLifeClient, exerciseRowId: string) {
  const { error } = await client.from("workout_plan_exercises").delete().eq("id", exerciseRowId);
  if (error) throw error;
}

/** Clones an existing plan's full structure into a new draft, tagged via duplicated_from. */
export async function duplicateWorkoutPlan(client: RisingLifeClient, planId: string) {
  const source = await getWorkoutPlanDetail(client, planId);

  const { data: newPlan, error: planError } = await client
    .from("workout_plans")
    .insert({
      student_id: source.student_id,
      title: `${source.title} (cópia)`,
      description: source.description ?? undefined,
      status: "draft",
      duplicated_from: source.id,
    })
    .select()
    .single();
  if (planError) throw planError;

  for (const day of source.workout_plan_days) {
    const { data: newDay, error: dayError } = await client
      .from("workout_plan_days")
      .insert({
        workout_plan_id: newPlan.id,
        order_index: day.order_index,
        label: day.label,
        notes: day.notes ?? undefined,
      })
      .select()
      .single();
    if (dayError) throw dayError;

    if (day.workout_plan_exercises.length > 0) {
      const { error: exercisesError } = await client.from("workout_plan_exercises").insert(
        day.workout_plan_exercises.map((ex) => ({
          workout_plan_day_id: newDay.id,
          exercise_id: ex.exercise_id,
          order_index: ex.order_index,
          prescribed_sets: ex.prescribed_sets ?? undefined,
          prescribed_reps: ex.prescribed_reps ?? undefined,
          prescribed_load_kg: ex.prescribed_load_kg ?? undefined,
          prescribed_rest_seconds: ex.prescribed_rest_seconds ?? undefined,
          notes: ex.notes ?? undefined,
        })),
      );
      if (exercisesError) throw exercisesError;
    }
  }

  return getWorkoutPlanDetail(client, newPlan.id);
}
