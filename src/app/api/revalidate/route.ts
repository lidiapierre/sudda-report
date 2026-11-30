import { revalidatePath } from "next/cache";
import { timingSafeEqual } from "node:crypto";

/**
 * On-demand refresh. The database calls this (pg_net trigger) whenever an article or image changes,
 * so edits show up immediately instead of after the ISR window.
 */
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  const given = request.headers.get("x-revalidate-secret") ?? "";
  if (!secret || given.length !== secret.length || !timingSafeEqual(Buffer.from(given), Buffer.from(secret))) {
    return Response.json({ ok: false }, { status: 401 });
  }
  revalidatePath("/", "layout");
  return Response.json({ ok: true, revalidated: new Date().toISOString() });
}
