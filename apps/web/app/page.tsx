import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * middleware.ts already redirects "/" based on auth + role; this is a
 * server-side fallback in case a request ever reaches this route directly.
 */
export default async function RootPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();

  if (!auth.user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", auth.user.id)
    .single();

  redirect(profile?.role === "professional" ? "/trainer" : "/student");
}
