import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { ArticleBriefSchema, draftArticle, EditorialNotReadyError } from "@/lib/agent/copywriter";

export const maxDuration = 300;

function authorized(request: NextRequest) {
  const secret = process.env.AGENT_TRIGGER_SECRET;
  const given = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!secret || !given) return false;
  const a = Buffer.from(secret);
  const b = Buffer.from(given);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * POST /api/agent/draft  (Authorization: Bearer $AGENT_TRIGGER_SECRET)
 * Body: { idea?, theme?, categorySlug?, notes? }
 * Writes one draft into the review queue. Never publishes.
 */
export async function POST(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = ArticleBriefSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  try {
    const result = await draftArticle(parsed.data);
    return NextResponse.json(result, { status: result.ok ? 201 : 422 });
  } catch (err) {
    if (err instanceof EditorialNotReadyError) {
      return NextResponse.json({ error: err.message }, { status: 409 });
    }
    console.error("[agent/draft]", err);
    return NextResponse.json({ error: "draft failed" }, { status: 500 });
  }
}
