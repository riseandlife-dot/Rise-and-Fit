import type { RisingLifeClient } from "../client";
import type { Tables, TablesInsert } from "@rising-life/types";

export async function getStravaConnection(
  client: RisingLifeClient,
): Promise<Tables<"strava_connections"> | null> {
  const { data: auth } = await client.auth.getUser();
  if (!auth.user) throw new Error("Not authenticated");

  const { data, error } = await client
    .from("strava_connections")
    .select("*")
    .eq("student_id", auth.user.id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

/**
 * Upserts the caller's own Strava connection (one row per student, enforced
 * by the table's unique constraint on student_id). Called only from
 * trusted server-side code (the OAuth callback route) that already
 * exchanged the authorization code for tokens — never from the browser.
 */
export async function saveStravaConnection(
  client: RisingLifeClient,
  input: {
    stravaAthleteId: number;
    accessToken: string;
    refreshToken: string;
    expiresAt: string;
    scope?: string;
  },
) {
  const { data: auth } = await client.auth.getUser();
  if (!auth.user) throw new Error("Not authenticated");

  // student_id must be in the row we send, not just stamped by the
  // BEFORE INSERT trigger — Postgres resolves ON CONFLICT against the
  // values actually being inserted, before any trigger can fill it in.
  const { data, error } = await client
    .from("strava_connections")
    .upsert(
      {
        student_id: auth.user.id,
        strava_athlete_id: input.stravaAthleteId,
        access_token: input.accessToken,
        refresh_token: input.refreshToken,
        expires_at: input.expiresAt,
        scope: input.scope,
      } satisfies TablesInsert<"strava_connections">,
      { onConflict: "student_id" },
    )
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function disconnectStrava(client: RisingLifeClient) {
  const { data: auth } = await client.auth.getUser();
  if (!auth.user) throw new Error("Not authenticated");

  const { error } = await client.from("strava_connections").delete().eq("student_id", auth.user.id);
  if (error) throw error;
}

export async function getStravaActivities(
  client: RisingLifeClient,
  studentId: string,
): Promise<Tables<"strava_activities">[]> {
  const { data, error } = await client
    .from("strava_activities")
    .select("*")
    .eq("student_id", studentId)
    .order("started_at", { ascending: false });
  if (error) throw error;
  return data;
}

/** Bulk upsert, keyed on strava_activity_id, so re-syncing just refreshes existing rows. */
export async function upsertStravaActivities(
  client: RisingLifeClient,
  activities: TablesInsert<"strava_activities">[],
) {
  if (activities.length === 0) return [];
  const { data, error } = await client
    .from("strava_activities")
    .upsert(activities, { onConflict: "strava_activity_id" })
    .select();
  if (error) throw error;
  return data;
}
