import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { saveStravaConnection } from "@rising-life/data";
import { exchangeStravaCode, STRAVA_STATE_COOKIE } from "@/lib/strava";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const integrationsUrl = new URL("/student/profile/integrations", origin);

  const error = searchParams.get("error");
  if (error) {
    integrationsUrl.searchParams.set("error", error === "access_denied" ? "denied" : "unknown");
    return NextResponse.redirect(integrationsUrl);
  }

  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const cookieStore = await cookies();
  const expectedState = cookieStore.get(STRAVA_STATE_COOKIE)?.value;
  cookieStore.delete(STRAVA_STATE_COOKIE);

  if (!code || !state || !expectedState || state !== expectedState) {
    integrationsUrl.searchParams.set("error", "invalid_state");
    return NextResponse.redirect(integrationsUrl);
  }

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    return NextResponse.redirect(new URL("/login", origin));
  }

  try {
    const token = await exchangeStravaCode(code);
    if (!token.athlete) throw new Error("Strava token response missing athlete id");

    await saveStravaConnection(supabase, {
      stravaAthleteId: token.athlete.id,
      accessToken: token.access_token,
      refreshToken: token.refresh_token,
      expiresAt: new Date(token.expires_at * 1000).toISOString(),
    });
  } catch {
    integrationsUrl.searchParams.set("error", "exchange_failed");
    return NextResponse.redirect(integrationsUrl);
  }

  integrationsUrl.searchParams.set("connected", "1");
  return NextResponse.redirect(integrationsUrl);
}
