import { z } from "zod";

/**
 * Zod schemas for every form input the apps collect. Shared between web and
 * mobile so validation rules live in exactly one place, and used as the
 * first line of defense before any Supabase write (RLS/triggers are the
 * authoritative enforcement in the database — these schemas exist to give
 * users fast, friendly feedback and to keep malformed input from ever
 * reaching the network call).
 */

export const emailSchema = z.string().trim().email();
export const passwordSchema = z.string().min(8, "Mínimo de 8 caracteres");

export const studentSignUpSchema = z.object({
  fullName: z.string().trim().min(2, "Informe seu nome completo"),
  email: emailSchema,
  password: passwordSchema,
});
export type StudentSignUpInput = z.infer<typeof studentSignUpSchema>;

export const professionalSignUpSchema = z.object({
  fullName: z.string().trim().min(2, "Informe seu nome completo"),
  email: emailSchema,
  password: passwordSchema,
});
export type ProfessionalSignUpInput = z.infer<typeof professionalSignUpSchema>;

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Informe sua senha"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const studentOnboardingSchema = z.object({
  heightCm: z.coerce.number().positive().max(300).optional(),
  startingWeightKg: z.coerce.number().positive().max(500).optional(),
  primaryGoal: z.string().trim().max(200).optional(),
  goalNotes: z.string().trim().max(2000).optional(),
  activityLevel: z.string().trim().max(100).optional(),
  medicalRestrictions: z.string().trim().max(2000).optional(),
});
export type StudentOnboardingInput = z.infer<typeof studentOnboardingSchema>;

export const professionalOnboardingSchema = z.object({
  bio: z.string().trim().max(2000).optional(),
  certifications: z.string().trim().max(2000).optional(),
  registrationNumber: z.string().trim().max(50).optional(),
});
export type ProfessionalOnboardingInput = z.infer<typeof professionalOnboardingSchema>;

export const bodyMeasurementSchema = z.object({
  studentId: z.string().uuid(),
  measuredAt: z.string().date().optional(),
  weightKg: z.coerce.number().positive().max(500).optional(),
  bodyFatPct: z.coerce.number().min(0).max(100).optional(),
  waistCm: z.coerce.number().positive().max(300).optional(),
  hipCm: z.coerce.number().positive().max(300).optional(),
  chestCm: z.coerce.number().positive().max(300).optional(),
  armCm: z.coerce.number().positive().max(100).optional(),
  thighCm: z.coerce.number().positive().max(150).optional(),
  calfCm: z.coerce.number().positive().max(100).optional(),
  notes: z.string().trim().max(2000).optional(),
});
export type BodyMeasurementInput = z.infer<typeof bodyMeasurementSchema>;

export const requestStudentLinkSchema = z.object({
  studentEmail: emailSchema,
});
export type RequestStudentLinkInput = z.infer<typeof requestStudentLinkSchema>;

export const redeemInviteCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .min(4)
    .max(16)
    .transform((v) => v.toUpperCase()),
});
export type RedeemInviteCodeInput = z.infer<typeof redeemInviteCodeSchema>;

export const workoutPlanExerciseInputSchema = z.object({
  exerciseId: z.string().uuid(),
  orderIndex: z.coerce.number().int().min(0),
  prescribedSets: z.coerce.number().int().positive().optional(),
  prescribedReps: z.string().trim().max(50).optional(),
  prescribedLoadKg: z.coerce.number().positive().max(1000).optional(),
  prescribedRestSeconds: z.coerce.number().int().positive().max(3600).optional(),
  notes: z.string().trim().max(1000).optional(),
});
export type WorkoutPlanExerciseInput = z.infer<typeof workoutPlanExerciseInputSchema>;

export const workoutPlanDayInputSchema = z.object({
  orderIndex: z.coerce.number().int().min(0),
  label: z.string().trim().min(1).max(100),
  notes: z.string().trim().max(1000).optional(),
  exercises: z.array(workoutPlanExerciseInputSchema).default([]),
});
export type WorkoutPlanDayInput = z.infer<typeof workoutPlanDayInputSchema>;

export const workoutPlanInputSchema = z.object({
  studentId: z.string().uuid(),
  title: z.string().trim().min(1).max(150),
  description: z.string().trim().max(2000).optional(),
  status: z.enum(["draft", "active", "archived"]).optional(),
  startDate: z.string().date().optional(),
  endDate: z.string().date().optional(),
  days: z.array(workoutPlanDayInputSchema).default([]),
});
export type WorkoutPlanInput = z.infer<typeof workoutPlanInputSchema>;

export const workoutExerciseLogInputSchema = z.object({
  workoutPlanExerciseId: z.string().uuid().optional(),
  exerciseId: z.string().uuid(),
  setNumber: z.coerce.number().int().positive().default(1),
  repsCompleted: z.coerce.number().int().min(0).optional(),
  loadKg: z.coerce.number().min(0).max(1000).optional(),
  painLevel: z.coerce.number().int().min(0).max(10).optional(),
  notes: z.string().trim().max(1000).optional(),
});
export type WorkoutExerciseLogInput = z.infer<typeof workoutExerciseLogInputSchema>;

export const workoutSessionInputSchema = z.object({
  workoutPlanId: z.string().uuid(),
  workoutPlanDayId: z.string().uuid().optional(),
  performedAt: z.string().datetime().optional(),
  overallNotes: z.string().trim().max(2000).optional(),
  logs: z.array(workoutExerciseLogInputSchema).default([]),
});
export type WorkoutSessionInput = z.infer<typeof workoutSessionInputSchema>;

export const exerciseCatalogInputSchema = z.object({
  name: z.string().trim().min(1).max(150),
  muscleGroup: z.string().trim().max(100).optional(),
  equipment: z.string().trim().max(100).optional(),
  videoUrl: z.string().trim().url().optional(),
  description: z.string().trim().max(2000).optional(),
});
export type ExerciseCatalogInput = z.infer<typeof exerciseCatalogInputSchema>;
