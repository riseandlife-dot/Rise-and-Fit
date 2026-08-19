import type { RisingLifeClient } from "../client";
import type { ExerciseCatalogInput } from "@rising-life/types";

export async function getExerciseCatalog(client: RisingLifeClient) {
  const { data, error } = await client
    .from("exercise_catalog")
    .select("*")
    .order("name", { ascending: true });
  if (error) throw error;
  return data;
}

/** Custom exercises created by the current (professional) user. */
export async function getMyExercises(client: RisingLifeClient) {
  const { data: auth } = await client.auth.getUser();
  if (!auth.user) throw new Error("Not authenticated");

  const { data, error } = await client
    .from("exercise_catalog")
    .select("*")
    .eq("created_by", auth.user.id)
    .order("name", { ascending: true });
  if (error) throw error;
  return data;
}

export async function createExercise(client: RisingLifeClient, input: ExerciseCatalogInput) {
  const { data, error } = await client
    .from("exercise_catalog")
    .insert({
      name: input.name,
      muscle_group: input.muscleGroup,
      equipment: input.equipment,
      video_url: input.videoUrl,
      description: input.description,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}
