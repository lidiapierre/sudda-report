---
name: instagram-carousel
description: Turn a published Sudda Report article into an Instagram carousel (slides + caption) with scripts/instagram/carousel.mjs. Use when asked to make an Instagram post for an article.
---

# Instagram carousel for an article

Posting is only done from step 5 of `write-article`, where Lidia's "publish" (her cover pick) is the approval for the
site and Instagram. Outside that flow, only produce the images and caption for Lidia to review; never post.

1. Fetch the article (Supabase connector, project `jtnqttygegxvhvovbrpj`):
   `select a.slug, a.headline, a.byline, a.body_md, c.name category, i.url, i.credit, i.source, i.license
    from articles a left join categories c on c.id=a.category_id left join images i on i.id=a.image_id
    where a.slug='<slug>' and a.status='published';`
2. Write a spec JSON like `scripts/instagram/examples/hidden-gem.json` (outside the repo or in the scratchpad):
   - 2 to 3 content slides, 4 to 5 slides total with cover and close. More only if the article earns it.
   - **Quotes** must be verbatim from the article, and funny out of context. Prefer a quote from a character over narration. Alternate cream and `"theme": "maroon"`.
   - **Numbers** slide only if the article has 3 or 4 absurd stats. Keep each label under about 12 words.
   - Keep every line short: phones show these at about 360px wide.
3. Caption (deadpan Sudda voice): hook of 2 to 3 short lines, then "Full story at the link in bio.",
   then the photo credit line when the licence asks for it (Unsplash: credit is courteous and already on the last slide),
   then 8 to 10 hashtags: always `#satire #srilanka`, plus place (`#mirissa #weligama #ahangama`), `#srilankatravel`,
   and audience tags (`#digitalnomad #expatlife #surfsrilanka` …). No hashtag that suggests the story is real.
   Never frame Sri Lanka as "a Buddhist country"; keep nationality and age out of the hook if both are in the headline.
4. Run `node scripts/instagram/carousel.mjs <spec> /mnt/project-files/instagram/<slug>` and look at every slide
   (check overflow warnings, text safe from edges, headline readable). Show Lidia the slides and caption in the thread.

## Publish (single image, used by `write-article` step 5)

Default format is one image, charcoal layout (`"layout": "post"`, `"style": "news-ink"`, see
`scripts/instagram/examples/land-post.json`).

1. Spec: `kicker` = the article's real category name. If the article has `breaking_until` set, add
   `"breaking": true`: the script then adds the blue accent and a BREAKING NEWS banner to the charcoal layout, `date` = publish date like "December 1, 2026" (date pill under
   the logo), the cover from the article's image, `headline` as published.
2. Caption: a longer news-style summary of the article in deadpan Sudda voice (a few short paragraphs, facts and
   best lines, no invented facts). No hashtags, no photo credit, no "link in bio". The last line is exactly
   `Read the full story at thesuddareport.com`.
3. Generate the JPEG and look at it (overflow warnings, readable headline). Apply any image/caption feedback from
   Lidia's reply.
4. Post with the `instagram-post` Supabase function: insert a row in `public.instagram_posts` (status 'approved',
   `image_sha256` of the JPEG, caption), then
   `curl -X POST "https://jtnqttygegxvhvovbrpj.supabase.co/functions/v1/instagram-post?id=<row id>" --data-binary @<jpg>`
   with the publishable key as bearer (Supabase connector `get_publishable_keys`). Optionally `?check=1` (GET)
   first to verify the token. Her publish pick is the approval; no second ask.
5. On success give her the post. On failure report the error and stop, no blind retries.
