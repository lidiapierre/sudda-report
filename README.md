# The Sudda Report

Satirical news about Sri Lanka for expats and tourists. Next.js 16 (App Router), Supabase, deployed on Vercel.

**Rule one: nothing publishes without an editor's approval.** Drafts (from the copywriting agent or by hand) go
into a review queue. Only a signed-in editor can approve them, and a database trigger refuses to publish any
article that lacks an approving review, so a bug can't bypass it.

## How it fits together

```
copywriting agent (Claude session, Opus 5.5) --> articles (status: in_review)
                                              |
                       /admin review queue (editor approves / requests changes / rejects)
                                              |
                              published --> public site (ISR, sitemap, RSS)
```

- `src/app/(site)`: public pages (home, article, category, about), plus `sitemap`, `robots`, `feed.xml`, OG image
- `src/app/admin`: review queue, article review page, edit, image attach, magic-link sign-in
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
3. Auth > URL configuration: add `<site url>/admin/auth/callback` as a redirect URL.
4. Create your user (Auth > Users > invite by email), then make them an editor:
   `insert into editors (user_id, email) select id, email from auth.users where email = 'you@example.com';`
5. Sign in at `/admin/login`.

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
