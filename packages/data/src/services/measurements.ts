import type { RisingLifeClient } from "../client";
import type { BodyMeasurementInput } from "@rising-life/types";

export async function getStudentMeasurements(client: RisingLifeClient, studentId: string) {
  const { data, error } = await client
    .from("body_measurements")
    .select("*")
    .eq("student_id", studentId)
    .order("measured_at", { ascending: true });
  if (error) throw error;
  return data;
}

export async function createBodyMeasurement(client: RisingLifeClient, input: BodyMeasurementInput) {
  const { data, error } = await client
    .from("body_measurements")
    .insert({
      student_id: input.studentId,
      measured_at: input.measuredAt,
      weight_kg: input.weightKg,
      body_fat_pct: input.bodyFatPct,
      waist_cm: input.waistCm,
      hip_cm: input.hipCm,
      chest_cm: input.chestCm,
      arm_cm: input.armCm,
      thigh_cm: input.thighCm,
      calf_cm: input.calfCm,
      notes: input.notes,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteBodyMeasurement(client: RisingLifeClient, measurementId: string) {
  const { error } = await client.from("body_measurements").delete().eq("id", measurementId);
  if (error) throw error;
}
