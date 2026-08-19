import type { Tables } from "./database";

/**
 * Hydrated (joined) shapes returned by packages/data's service functions.
 *
 * The hand-written `Database` type in database.ts has no `Relationships`
 * metadata (that only comes from `supabase gen types`), so supabase-js
 * cannot auto-infer nested `select("*, child(*)")` result shapes the way it
 * would against generated types. Service functions instead pass one of
 * these as an explicit generic to `.select<Query, Shape>()`. Regenerating
 * real types later makes these redundant — safe to delete at that point.
 */

type ProfileSummary = Pick<Tables<"profiles">, "id" | "full_name" | "email" | "avatar_url">;

export type WorkoutPlanExerciseWithCatalog = Tables<"workout_plan_exercises"> & {
  exercise_catalog: Tables<"exercise_catalog">;
};

export type WorkoutPlanDayWithExercises = Tables<"workout_plan_days"> & {
  workout_plan_exercises: WorkoutPlanExerciseWithCatalog[];
};

export type WorkoutPlanDetail = Tables<"workout_plans"> & {
  workout_plan_days: WorkoutPlanDayWithExercises[];
};

export type WorkoutExerciseLogWithCatalog = Tables<"workout_exercise_logs"> & {
  exercise_catalog: Tables<"exercise_catalog">;
};

export type WorkoutSessionDetail = Tables<"workout_sessions"> & {
  workout_exercise_logs: WorkoutExerciseLogWithCatalog[];
};

export type WorkoutSessionWithPlanInfo = Tables<"workout_sessions"> & {
  workout_plans: Pick<Tables<"workout_plans">, "title"> | null;
  workout_plan_days: Pick<Tables<"workout_plan_days">, "label"> | null;
};

export type StudentLinkWithProfessional = Tables<"student_professional_links"> & {
  professional: ProfileSummary | null;
};

export type ProfessionalLinkWithStudent = Tables<"student_professional_links"> & {
  student: ProfileSummary | null;
};

export type LinkedStudentRow = {
  student_id: string;
  student:
    | (ProfileSummary & { student_profiles: Tables<"student_profiles"> | null })
    | null;
};

export type ProfessionalProfileWithType = Tables<"professional_profiles"> & {
  professional_types: Pick<Tables<"professional_types">, "code" | "label"> | null;
};
