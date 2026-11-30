import { NextResponse } from "next/server";
import { clientIp, engagementEnabled, isSameOrigin, rpc, SLUG_RE, TOKEN_RE } from "@/lib/engagement";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!engagementEnabled || !(await isSameOrigin())) return NextResponse.json({ ok: false }, { status: 403 });
  const body = (await req.json().catch(() => null)) as { slug?: string; token?: string } | null;
  if (!body || !SLUG_RE.test(body.slug ?? "") || !TOKEN_RE.test(body.token ?? "")) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const { data, error } = await rpc("toggle_like", { p_slug: body.slug, p_token: body.token, p_ip: await clientIp() });
  if (error || !data) return NextResponse.json({ ok: false }, { status: 500 });
  return NextResponse.json(data, { status: data.ok ? 200 : 429 });
}
