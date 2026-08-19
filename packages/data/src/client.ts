import { createClient, type SupabaseClient, type SupabaseClientOptions } from "@supabase/supabase-js";
import type { Database } from "@rising-life/types";

export type RisingLifeClient = SupabaseClient<Database>;

/**
 * Platform-agnostic client factory. Both apps' auth persistence differs
 * (browser cookies via @supabase/ssr on web, AsyncStorage on mobile) so
 * `options.auth` is passed straight through by the caller — this factory
 * only fixes the `Database` generic and keeps the construction call in one
 * place.
 */
export function createSupabaseClient(
  url: string,
  anonKey: string,
  options?: SupabaseClientOptions<"public">,
): RisingLifeClient {
  if (!url || !anonKey) {
    throw new Error(
      "createSupabaseClient: url and anonKey are required (check your env vars).",
    );
  }
  return createClient<Database>(url, anonKey, options);
}
