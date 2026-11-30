import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { COPYWRITER_MODEL } from "@/lib/ai/models";
import { createServiceClient } from "@/lib/supabase/server";
import { loadEditorialBrief } from "./editorial";

/**
 * The copywriting agent.
 *
 * Takes a brief, writes one satirical article with Claude Opus 5.5, and files it
 * in the review queue (status 'in_review'). It cannot publish: the database
 * refuses to publish anything without an editor's approval.
 *
 * The editorial voice lives in /editorial, not in this file.
 */

export const ArticleBriefSchema = z.object({
  /** A specific angle or headline idea. Optional: the agent may pitch its own within the themes. */
  idea: z.string().max(1000).optional(),
  /** One of the themes in editorial/themes.md, or free text. */
  theme: z.string().max(200).optional(),
  categorySlug: z.string().regex(/^[a-z0-9-]+$/).optional(),
  notes: z.string().max(2000).optional(),
});
export type ArticleBrief = z.infer<typeof ArticleBriefSchema>;

const DraftSchema = z.object({
  headline: z.string(),
  dek: z.string(),
  body_markdown: z.string(),
  category_slug: z.string(),
  tags: z.array(z.string()),
  slug: z.string(),
  image_brief: z.string(),
});

// Structural instructions only. Voice, tone, targets and red lines come from editorial/.
const SYSTEM_FRAME = `You write articles for The Sudda Report, a satirical news site about Sri Lanka for expats and tourists.
Everything you write is clearly satire and will be reviewed by a human editor before publication.

Follow the style guide and themes below exactly; they are the editorial policy.

Output fields:
- headline: the article headline.
- dek: a one-sentence standfirst.
- body_markdown: the article body in Markdown (paragraphs, optional subheadings). No headline in the body.
- category_slug: one of the category slugs provided.
- tags: 2 to 6 lowercase tags.
- slug: a short URL slug, lowercase words joined with hyphens.
- image_brief: a description of an illustrative stock photo or generated image to accompany the piece. It must never be a photo of a real, identifiable person.`;

export class EditorialNotReadyError extends Error {
  constructor() {
    super("editorial/style-guide.md is still a placeholder. Agree the style guide before running the agent.");
  }
}

export async function draftArticle(brief: ArticleBrief) {
  const editorial = await loadEditorialBrief();
  if (!editorial.ready) throw new EditorialNotReadyError();

  const db = createServiceClient();
  const { data: categories, error: catError } = await db.from("categories").select("id, slug, name");
  if (catError) throw catError;

  const { data: run, error: runError } = await db
    .from("generation_runs")
    .insert({ model: COPYWRITER_MODEL, prompt_version: editorial.version, brief })
    .select("id")
    .single();
  if (runError) throw runError;

  const finishRun = (fields: Record<string, unknown>) =>
    db.from("generation_runs").update({ ...fields, finished_at: new Date().toISOString() }).eq("id", run.id);

  try {
    const client = new Anthropic();
    // No model fallbacks on purpose: project policy is that articles are written by Opus 5.5 only.
    const response = await client.messages.parse({
      model: COPYWRITER_MODEL,
      max_tokens: 16000,
      output_config: { effort: "high", format: zodOutputFormat(DraftSchema) },
      system: [
        SYSTEM_FRAME,
        `# Style guide\n\n${editorial.styleGuide}`,
        `# Themes\n\n${editorial.themes}`,
        `# Categories\n\n${(categories ?? []).map((c) => `- ${c.slug}: ${c.name}`).join("\n")}`,
      ].join("\n\n"),
      messages: [
        {
          role: "user",
          content: `Write one article from this brief:\n\n${JSON.stringify(brief, null, 2)}`,
        },
      ],
    });

    const usage = { input_tokens: response.usage.input_tokens, output_tokens: response.usage.output_tokens };

    if (response.stop_reason === "refusal") {
      await finishRun({ status: "refused", error: response.stop_details?.explanation ?? "refused", ...usage });
      return { ok: false as const, runId: run.id, reason: "refused" };
    }
    if (response.stop_reason === "max_tokens" || !response.parsed_output) {
      await finishRun({ status: "failed", error: `no parsable output (stop_reason=${response.stop_reason})`, ...usage });
      return { ok: false as const, runId: run.id, reason: "no_output" };
    }

    const draft = response.parsed_output;
    const category = categories?.find((c) => c.slug === (brief.categorySlug ?? draft.category_slug));
    const baseSlug = draft.slug.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "untitled";

    const { data: article, error: insertError } = await db
      .from("articles")
      .insert({
        slug: `${baseSlug}-${run.id.slice(0, 6)}`,
        headline: draft.headline,
        dek: draft.dek,
        body_md: draft.body_markdown,
        category_id: category?.id ?? null,
        tags: draft.tags,
        image_brief: draft.image_brief,
        status: "in_review",
        generation_run_id: run.id,
      })
      .select("id")
      .single();
    if (insertError) throw insertError;

    await finishRun({ status: "succeeded", ...usage });
    return { ok: true as const, runId: run.id, articleId: article.id };
  } catch (err) {
    await finishRun({ status: "failed", error: err instanceof Error ? err.message : String(err) });
    throw err;
  }
}
