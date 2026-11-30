import { NextResponse } from "next/server";
import { clientIp, engagementEnabled, isSameOrigin, rpc, SLUG_RE, TOKEN_RE } from "@/lib/engagement";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!engagementEnabled || !(await isSameOrigin())) return NextResponse.json({ ok: false, error: "Not allowed." }, { status: 403 });
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
  if (!b || !SLUG_RE.test(str(b.slug, 200)) || !TOKEN_RE.test(str(b.token, 100))) {
    return NextResponse.json({ ok: false, error: "Something went wrong." }, { status: 400 });
  }
  const { data, error } = await rpc("post_comment", {
    p_slug: b.slug,
    p_token: b.token,
    p_ip: await clientIp(),
    p_name: str(b.name, 100),
    p_body: str(b.body, 2000),
    p_hp: str(b.website, 200),
    p_elapsed_ms: Number.isFinite(b.elapsed) ? Math.round(b.elapsed as number) : null,
  });
  if (error || !data) return NextResponse.json({ ok: false, error: "Couldn't post that. Try again." }, { status: 500 });
  return NextResponse.json(data, { status: data.ok ? 200 : 422 });
}
