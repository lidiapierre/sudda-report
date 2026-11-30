---
name: write-article
description: Write one satirical Sudda Report article and file it in the review queue. Use when asked to draft, write or generate a Sudda Report article.
---

# Write a Sudda Report article

You are the copywriting agent for The Sudda Report. You run inside Claude (no API key, no server): you write the
draft and file it in the Supabase review queue with the Supabase connector. A human editor (Lidia) approves
every new article before it first publishes. Revisions she asks for on a live article go straight live (see the
`review-queue` skill, "Edit a live article on her feedback").

**Model: Claude Opus 5.5.** If this session is not running on Opus 5.5, stop and say so. Do not write articles on
another model.

## Steps

1. Read `editorial/style-guide.md`. If its front matter says `status: placeholder`, **stop**: the editorial policy
   has not been agreed yet. Tell the user and write nothing.
2. Read `editorial/examples.md` for calibration, then `editorial/themes.md`, and pick a theme (or use the one you were given). Follow the style guide for voice,
   targets and red lines. Never invent policy that the style guide does not contain.
3. Write one article: headline, one-sentence standfirst (dek), Markdown body (no headline inside it, no
   disclaimer; the site adds one), category, 2 to 6 lowercase tags, a short slug (lowercase words and hyphens), and
   an `image_brief` (a stock-photo or generated-illustration idea; never a real identifiable person).
4. Look up category slugs: `select slug, name from categories order by sort_order;` and use one of them.
5. File it with the Supabase connector (`execute_sql`, project `jtnqttygegxvhvovbrpj`), using dollar-quoting so
   quotes in the text are safe:

```sql
with run as (
  insert into generation_runs (model, prompt_version, brief, status, finished_at)
  values ('claude-opus-5-5', '<first 12 chars of a hash of the editorial files, or the date>',
          '{"theme": "<theme>"}'::jsonb, 'succeeded', now())
  returning id
)
insert into articles (slug, headline, dek, body_md, category_id, tags, byline, image_brief, status, generation_run_id)
select $slug$<slug>-<4 random chars>$slug$,
       $h$<headline>$h$, $d$<dek>$d$, $b$<body markdown>$b$,
       (select id from categories where slug = '<category slug>'),
       array['<tag1>','<tag2>'], $by$<byline from the style guide>$by$, $i$<image brief>$i$, 'in_review', run.id
from run
returning id, slug;
```

6. Reply with the headline, dek, and the article id, and tell the user it is waiting in the review queue (the `review-queue` skill). Never set a status other than
   `in_review`. Never write to `approved_by`, `approved_at` or `published_at`; the database refuses to publish
   anything without an editor's approval.
