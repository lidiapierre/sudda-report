/**
 * Model policy for The Sudda Report.
 *
 * - The copywriting agent (drafts articles) runs on Claude Opus 5.5.
 * - Everything else (summaries, SEO helpers, tagging, any future utility)
 *   runs on Claude Sonnet 5.5.
 *
 * Import from here instead of hard-coding model ids elsewhere.
 */
export const COPYWRITER_MODEL = "claude-opus-5-5" as const;
export const DEFAULT_MODEL = "claude-sonnet-5-5" as const;
