# The Sudda Report

Satirical news about Sri Lanka for expats and tourists. Next.js 16 (App Router), Supabase, deployed on Vercel.

**Rule one: nothing publishes without the editor's approval.** Drafts go into a review queue, the editor reviews
them in conversation with Claude, and a database trigger refuses to publish any article that lacks an approving
review from an editor, so a bug can't bypass it.

## How it fits together

```
copywriting agent (Claude session, Opus 5.5) --> articles (status: in_review)
                                              |
             review in Claude (editor approves / requests changes / rejects)
                                              |
                              published --> public site (ISR, sitemap, RSS)
```

- `src/app/(site)`: public pages (home, article, category, about), plus `sitemap`, `robots`, `feed.xml`, OG image
- `.claude/skills/review-queue`: how Claude runs the review with the editor, in chat
- `.claude/skills/write-article`: the copywriting agent's instructions. Voice and themes live in `editorial/`, not in code
- `src/lib/ai/models.ts`: model policy (Opus 5.5 for the copywriter, Sonnet 5.5 for everything else)
- `supabase/migrations`: schema, approval trigger, row level security
- `docs/brand.md`: brand direction

Without Supabase env vars the public site shows five clearly-marked sample articles, so you can run it immediately.

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Set up Supabase

1. Create a Supabase project. Run `supabase/migrations/*.sql`, then `supabase/seed.sql` (SQL editor or `supabase db push`).
2. Put the URL and anon key in `.env.local` (and in Vercel).
3. Add the editor: `insert into editors (email) values ('you@example.com');`

Review is done in Claude, so there is no web login.

## Copywriting agent

There is no API usage: the agent is a Claude session on **Opus 5.5** that follows the `write-article` skill
(`.claude/skills/write-article`). It reads `editorial/`, writes one article, and files it in the review queue
through the Supabase connector. Ask Claude to "write a Sudda Report article" (optionally with a theme), or run it on
a schedule as a Claude scheduled task.

It refuses to write until `editorial/style-guide.md` is switched from `status: placeholder` to `status: active`.
The style guide is still to be agreed, so no editorial policy is baked in.

## Deploy

Import the repo into Vercel, add the env vars from `.env.example`, set `NEXT_PUBLIC_SITE_URL` to the real domain.

## Not built yet

Scheduled drafting, image search and generation, newsletter, comments, analytics, and a custom domain.
