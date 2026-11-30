/**
 * Model policy for The Sudda Report.
 *
 * - The copywriting agent (drafts articles) runs in Claude on Opus 5.5.
 * - Everything else runs on Sonnet 5.5.
 *
 * There is no Anthropic API usage in this app: the agent is a Claude session
 * (see .claude/skills/write-article), so these are documentation, not config.
 */
export const COPYWRITER_MODEL = "claude-opus-5-5" as const;
export const DEFAULT_MODEL = "claude-sonnet-5-5" as const;
