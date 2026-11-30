import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient as createPlainClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { supabaseAnonKey, supabaseUrl } from "./env";

/** Session-aware client for the admin area (reads auth cookies). */
export async function createSessionClient() {
  const cookieStore = await cookies();
  return createServerClient(supabaseUrl!, supabaseAnonKey!, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (toSet) => {
        try {
          toSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component: the proxy refreshes the session instead.
        }
      },
    },
  });
}

/** Cookie-less anon client for public pages, so they stay statically cacheable. */
export function createPublicClient() {
  return createPlainClient(supabaseUrl!, supabaseAnonKey!, {
    auth: { persistSession: false },
  });
}

/**
 * Service-role client. Only for the copywriting agent's server route.
 * Bypasses RLS, but the database trigger still blocks publishing.
 */
export function createServiceClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set");
  return createPlainClient(supabaseUrl, key, { auth: { persistSession: false } });
}
