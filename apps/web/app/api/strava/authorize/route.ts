import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getStravaAuthorizeUrl, STRAVA_STATE_COOKIE } from "@/lib/strava";

/** Starts the Strava OAuth flow: stamps a CSRF state cookie, then redirects to Strava. */
export async function GET() {
  const state = randomBytes(16).toString("hex");

  const cookieStore = await cookies();
  cookieStore.set(STRAVA_STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 600,
    path: "/",
  });

  return NextResponse.redirect(getStravaAuthorizeUrl(state));
}
