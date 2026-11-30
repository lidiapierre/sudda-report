# Instagram carousel generator

Turns a published article into an Instagram post (single image, `"layout": "post"`, the default recommendation) or carousel: 1080x1350 (4:5) JPEGs, each well under 8 MB, plus a caption.

```
node scripts/instagram/carousel.mjs scripts/instagram/examples/hidden-gem.json [outDir]
```

Output goes to `out/instagram/<slug>/` (git-ignored): `01.jpg` … `NN.jpg` and `caption.txt`.
Needs `npm install` (brand fonts come from `@fontsource-variable/*`) and Playwright with Chromium
(set `CHROMIUM_PATH` if it is not found). The cover photo is downloaded from the image URL in the spec.

## Structure (4 to 6 slides)

1. **Cover**: the article's photo, the red-box logo, and the headline on a newsprint card. "Swipe".
2. **Quote** (1 to 3 of these): the funniest line from the piece, as a designed text card.
   Use `"theme": "maroon"` to alternate the background.
3. **Numbers** or **text** (optional): the absurd stats, or one deadpan paragraph.
4. **Close**: logo, "Link in bio", follow/share line, "Satire" line and the photo credit.

Slides 2 to 4 are chosen by hand (see the skill): the ones that work out of context.

## Spec format

See `examples/hidden-gem.json`. Keys: `slug`, `kicker` (category), `headline`, `byline`,
`cover {url|src, position, credit, source, license}`, `slides[]` (`quote | numbers | text`),
`cta {headline, button, line}`, `caption`. Use `*italics*` inline. Text auto-shrinks to fit;
the script warns if it still overflows.

## Hosting later

Instagram's API needs public image URLs. Proposal: a public Supabase Storage bucket `instagram`
(`<slug>/01.jpg` …), uploaded by the publishing step. Not set up yet.
