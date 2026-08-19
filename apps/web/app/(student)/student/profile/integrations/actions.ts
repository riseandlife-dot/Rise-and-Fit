"use server";

import { revalidatePath } from "next/cache";
import { disconnectStrava, getStravaConnection, saveStravaConnection, upsertStravaActivities } from "@rising-life/data";
import type { TablesInsert } from "@rising-life/types";
import { fetchRecentActivities, getValidAccessToken } from "@/lib/strava";
import { createClient } from "@/lib/supabase/server";

export type ActionState = { error: string } | { ok: true } | null;

export async function disconnectStravaAction() {
  const supabase = await createClient();
  await disconnectStrava(supabase);
  revalidatePath("/student/profile/integrations");
}

export async function syncStravaActivitiesAction(): Promise<ActionState> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "Não autenticado" };

  const connection = await getStravaConnection(supabase);
  if (!connection) return { error: "Conecte sua conta Strava primeiro" };

  try {
    const { accessToken, refreshed } = await getValidAccessToken({
      accessToken: connection.access_token,
      refreshToken: connection.refresh_token,
      expiresAt: connection.expires_at,
    });

    if (refreshed) {
      await saveStravaConnection(supabase, {
        stravaAthleteId: connection.strava_athlete_id,
        accessToken: refreshed.access_token,
        refreshToken: refreshed.refresh_token,
        expiresAt: new Date(refreshed.expires_at * 1000).toISOString(),
      });
    }

    const activities = await fetchRecentActivities(accessToken);
    const rows: TablesInsert<"strava_activities">[] = activities.map((a) => ({
      student_id: auth.user.id,
      strava_activity_id: a.id,
      type: a.type,
      name: a.name,
      distance_m: a.distance,
      moving_time_seconds: a.moving_time,
      average_heartrate: a.average_heartrate,
      calories: a.calories,
      started_at: a.start_date,
    }));
    await upsertStravaActivities(supabase, rows);
  } catch {
    return { error: "Não foi possível sincronizar com o Strava. Tente novamente." };
  }

  revalidatePath("/student/profile/integrations");
  return { ok: true };
}
