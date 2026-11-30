import "server-only";
import { headers } from "next/headers";
import { isSupabaseConfigured } from "./supabase/env";
import { createPublicClient } from "./supabase/server";

/**
 * Anonymous likes and comments. Everything is enforced inside Postgres
 * (SECURITY DEFINER functions): the anon key can only call these functions,
 * never read or write the tables directly. See supabase/migrations/*likes_comments*.
 */

export const SLUG_RE = /^[a-z0-9-]{1,120}$/;
export const TOKEN_RE = /^[A-Za-z0-9_-]{16,64}$/;

export async function clientIp(): Promise<string> {
  const h = await headers();
  return (h.get("x-vercel-forwarded-for") ?? h.get("x-forwarded-for") ?? "").split(",")[0].trim();
}

/** Reject cross-site POSTs (cheap protection against scripted abuse from other pages). */
export async function isSameOrigin(): Promise<boolean> {
  const h = await headers();
  const origin = h.get("origin");
  const host = h.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export const engagementEnabled = isSupabaseConfigured;
export const rpc = (fn: string, args: Record<string, unknown>) => createPublicClient().rpc(fn, args);
