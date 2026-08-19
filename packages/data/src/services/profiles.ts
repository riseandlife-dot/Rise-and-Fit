import type { RisingLifeClient } from "../client";
import type {
  ProfessionalOnboardingInput,
  ProfessionalProfileWithType,
  StudentOnboardingInput,
} from "@rising-life/types";

export async function getMyProfile(client: RisingLifeClient) {
  const { data: auth } = await client.auth.getUser();
  if (!auth.user) throw new Error("Not authenticated");

  const { data, error } = await client
    .from("profiles")
    .select("*")
    .eq("id", auth.user.id)
    .single();
  if (error) throw error;
  return data;
}

export async function getMyStudentProfile(client: RisingLifeClient) {
  const { data: auth } = await client.auth.getUser();
  if (!auth.user) throw new Error("Not authenticated");

  const { data, error } = await client
    .from("student_profiles")
    .select("*")
    .eq("profile_id", auth.user.id)
    .single();
  if (error) throw error;
  return data;
}

export async function updateMyStudentProfile(
  client: RisingLifeClient,
  input: StudentOnboardingInput,
) {
  const { data: auth } = await client.auth.getUser();
  if (!auth.user) throw new Error("Not authenticated");

  const { data, error } = await client
    .from("student_profiles")
    .update({
      height_cm: input.heightCm,
      starting_weight_kg: input.startingWeightKg,
      primary_goal: input.primaryGoal,
      goal_notes: input.goalNotes,
      activity_level: input.activityLevel,
      medical_restrictions: input.medicalRestrictions,
      onboarding_completed: true,
    })
    .eq("profile_id", auth.user.id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

const PROFESSIONAL_PROFILE_SELECT = "*, professional_types(code, label)";

export async function getMyProfessionalProfile(
  client: RisingLifeClient,
): Promise<ProfessionalProfileWithType> {
  const { data: auth } = await client.auth.getUser();
  if (!auth.user) throw new Error("Not authenticated");

  const { data, error } = await client
    .from("professional_profiles")
    .select<typeof PROFESSIONAL_PROFILE_SELECT, ProfessionalProfileWithType>(
      PROFESSIONAL_PROFILE_SELECT,
    )
    .eq("profile_id", auth.user.id)
    .single();
  if (error) throw error;
  return data;
}

export async function updateMyProfessionalProfile(
  client: RisingLifeClient,
  input: ProfessionalOnboardingInput,
) {
  const { data: auth } = await client.auth.getUser();
  if (!auth.user) throw new Error("Not authenticated");

  const { data, error } = await client
    .from("professional_profiles")
    .update({
      bio: input.bio,
      certifications: input.certifications,
      registration_number: input.registrationNumber,
      onboarding_completed: true,
    })
    .eq("profile_id", auth.user.id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

/** Regenerates the caller's (professional) invite code via the regenerate_invite_code RPC. */
export async function regenerateInviteCode(client: RisingLifeClient) {
  const { data, error } = await client.rpc("regenerate_invite_code");
  if (error) throw error;
  return data;
}
