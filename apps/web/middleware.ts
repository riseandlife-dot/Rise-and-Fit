import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@rising-life/types";

type CookieToSet = { name: string; value: string; options: CookieOptions };

const PUBLIC_PATHS = ["/login", "/signup", "/confirm-email", "/auth/callback"];

function isPublicPath(pathname: string) {
  return PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/**
 * Refreshes the Supabase session cookie on every request (required by
 * @supabase/ssr) and gates access: unauthenticated users are sent to
 * /login, authenticated users are routed into /student or /trainer based on
 * their profiles.role, and a student can never reach a /trainer/* route (or
 * vice versa) even by typing the URL directly.
 */
export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: CookieToSet[]) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  if (!user) {
    if (isPublicPath(pathname)) return response;
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  const role = profile?.role;
  const onboardingPath = role === "professional" ? "/trainer/onboarding" : "/student/onboarding";
  const homePath = role === "professional" ? "/trainer" : "/student";

  if (pathname === "/" || isPublicPath(pathname)) {
    return NextResponse.redirect(new URL(homePath, request.url));
  }

  if (pathname.startsWith("/trainer") && role !== "professional") {
    return NextResponse.redirect(new URL("/student", request.url));
  }

  if (pathname.startsWith("/student") && role !== "student") {
    return NextResponse.redirect(new URL("/trainer", request.url));
  }

  if (pathname !== onboardingPath) {
    const { data: extension } = await supabase
      .from(role === "professional" ? "professional_profiles" : "student_profiles")
      .select("onboarding_completed")
      .eq("profile_id", user.id)
      .single();

    if (extension && !extension.onboarding_completed) {
      return NextResponse.redirect(new URL(onboardingPath, request.url));
    }
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except static assets and Next internals.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
