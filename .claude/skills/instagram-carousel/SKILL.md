---
name: instagram-carousel
description: Turn a published Sudda Report article into an Instagram carousel (slides + caption) with scripts/instagram/carousel.mjs. Use when asked to make an Instagram post for an article.
---

# Instagram carousel for an article

Never post anything. This skill only produces the images and caption for Lidia to review.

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
