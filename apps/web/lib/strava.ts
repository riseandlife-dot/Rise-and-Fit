/**
 * Server-only Strava OAuth + API client. Never import this from a Client
 * Component — it reads STRAVA_CLIENT_SECRET, which must never reach the
 * browser bundle (no "use client" directive, and no NEXT_PUBLIC_ prefix on
 * the secret).
 */

export const STRAVA_STATE_COOKIE = "strava_oauth_state";

const STRAVA_CLIENT_ID = process.env.STRAVA_CLIENT_ID!;
const STRAVA_CLIENT_SECRET = process.env.STRAVA_CLIENT_SECRET!;
const STRAVA_REDIRECT_URI = process.env.STRAVA_REDIRECT_URI!;

type StravaTokenResponse = {
  access_token: string;
  refresh_token: string;
  expires_at: number; // unix seconds
  athlete?: { id: number };
};

export type StravaActivity = {
  id: number;
  type: string;
  name: string;
  distance: number; // meters
  moving_time: number; // seconds
  average_heartrate?: number;
  calories?: number;
  start_date: string; // ISO
};

/** Read-only activity scope — no write access to the athlete's Strava account is requested. */
const SCOPE = "activity:read_all";

export function getStravaAuthorizeUrl(state: string) {
  const url = new URL("https://www.strava.com/oauth/authorize");
  url.searchParams.set("client_id", STRAVA_CLIENT_ID);
  url.searchParams.set("redirect_uri", STRAVA_REDIRECT_URI);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("approval_prompt", "auto");
  url.searchParams.set("scope", SCOPE);
  url.searchParams.set("state", state);
  return url.toString();
}

export async function exchangeStravaCode(code: string): Promise<StravaTokenResponse> {
  const res = await fetch("https://www.strava.com/oauth/token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: STRAVA_CLIENT_ID,
      client_secret: STRAVA_CLIENT_SECRET,
      code,
      grant_type: "authorization_code",
    }),
  });
  if (!res.ok) throw new Error(`Strava token exchange failed: ${res.status} ${await res.text()}`);
  return res.json();
}

export async function refreshStravaToken(refreshToken: string): Promise<StravaTokenResponse> {
  const res = await fetch("https://www.strava.com/oauth/token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: STRAVA_CLIENT_ID,
      client_secret: STRAVA_CLIENT_SECRET,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });
  if (!res.ok) throw new Error(`Strava token refresh failed: ${res.status} ${await res.text()}`);
  return res.json();
}

/**
 * Returns a valid access token, transparently refreshing (and persisting
 * the refreshed tokens) if the stored one has expired. Strava access
 * tokens are short-lived (~6h); refresh tokens are long-lived.
 */
export async function getValidAccessToken(connection: {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
}): Promise<{ accessToken: string; refreshed: StravaTokenResponse | null }> {
  const expiresAt = new Date(connection.expiresAt).getTime();
  const oneMinuteFromNow = Date.now() + 60_000;

  if (expiresAt > oneMinuteFromNow) {
    return { accessToken: connection.accessToken, refreshed: null };
  }

  const refreshed = await refreshStravaToken(connection.refreshToken);
  return { accessToken: refreshed.access_token, refreshed };
}

export async function fetchRecentActivities(
  accessToken: string,
  afterUnixSeconds?: number,
): Promise<StravaActivity[]> {
  const url = new URL("https://www.strava.com/api/v3/athlete/activities");
  url.searchParams.set("per_page", "50");
  if (afterUnixSeconds) url.searchParams.set("after", String(afterUnixSeconds));

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error(`Strava activities fetch failed: ${res.status} ${await res.text()}`);
  return res.json();
}
