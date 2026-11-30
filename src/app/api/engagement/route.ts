import { NextResponse } from "next/server";
import { engagementEnabled, rpc, SLUG_RE, TOKEN_RE } from "@/lib/engagement";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug") ?? "";
  const token = searchParams.get("t");
  if (!engagementEnabled || !SLUG_RE.test(slug)) return NextResponse.json({ likes: 0, liked: false, comments: [] });
  const { data, error } = await rpc("engagement", { p_slug: slug, p_token: token && TOKEN_RE.test(token) ? token : null });
  if (error || !data) return NextResponse.json({ likes: 0, liked: false, comments: [] });
  return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
}
