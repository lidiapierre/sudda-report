import "server-only";
import { createClient as createPlainClient } from "@supabase/supabase-js";
import { supabaseAnonKey, supabaseUrl } from "./env";

/** Cookie-less anon client for public pages, so they stay statically cacheable. */
export function createPublicClient() {
  return createPlainClient(supabaseUrl!, supabaseAnonKey!, {
    auth: { persistSession: false },
  });
}
