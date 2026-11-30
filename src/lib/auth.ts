import "server-only";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "./supabase/env";
import { createSessionClient } from "./supabase/server";

/**
 * Returns a session client for a signed-in editor, or redirects to /admin/login.
 * Editors are listed in the `editors` table; RLS uses the same table.
 */
export async function requireEditor() {
  if (!isSupabaseConfigured) redirect("/admin/setup");
  const supabase = await createSessionClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: editor } = await supabase.from("editors").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!editor) redirect("/admin/login?error=not-an-editor");
  return { supabase, user };
}
