import type { RisingLifeClient } from "../client";
import type {
  WorkoutSessionDetail,
  WorkoutSessionInput,
  WorkoutSessionWithPlanInfo,
} from "@rising-life/types";

const HISTORY_SELECT = "*, workout_plans(title), workout_plan_days(label)";
const SESSION_DETAIL_SELECT = "*, workout_exercise_logs(*, exercise_catalog(*))";

export async function getSessionHistory(
  client: RisingLifeClient,
  studentId: string,
): Promise<WorkoutSessionWithPlanInfo[]> {
  const { data, error } = await client
    .from("workout_sessions")
    .select<typeof HISTORY_SELECT, WorkoutSessionWithPlanInfo>(HISTORY_SELECT)
    .eq("student_id", studentId)
    .order("performed_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function getSessionDetail(
  client: RisingLifeClient,
  sessionId: string,
): Promise<WorkoutSessionDetail> {
  const { data, error } = await client
    .from("workout_sessions")
    .select<typeof SESSION_DETAIL_SELECT, WorkoutSessionDetail>(SESSION_DETAIL_SELECT)
    .eq("id", sessionId)
    .single();
  if (error) throw error;
  return data;
}

/**
 * Logs a completed session together with its per-set exercise logs. Not a
 * single DB transaction (see createWorkoutPlan for the same caveat) — if the
 * logs insert fails after the session was created, the session is left
 * without logs and the caller should surface a retry rather than silently
 * losing the workout.
 */
export async function logWorkoutSession(client: RisingLifeClient, input: WorkoutSessionInput) {
  const { data: session, error: sessionError } = await client
    .from("workout_sessions")
    .insert({
      workout_plan_id: input.workoutPlanId,
      workout_plan_day_id: input.workoutPlanDayId,
      performed_at: input.performedAt,
      overall_notes: input.overallNotes,
    })
    .select()
    .single();
  if (sessionError) throw sessionError;

  if (input.logs.length > 0) {
    const { error: logsError } = await client.from("workout_exercise_logs").insert(
      input.logs.map((log) => ({
        workout_session_id: session.id,
        workout_plan_exercise_id: log.workoutPlanExerciseId,
        exercise_id: log.exerciseId,
        set_number: log.setNumber,
        reps_completed: log.repsCompleted,
        load_kg: log.loadKg,
        pain_level: log.painLevel,
        notes: log.notes,
      })),
    );
    if (logsError) throw logsError;
  }

  return getSessionDetail(client, session.id);
}
