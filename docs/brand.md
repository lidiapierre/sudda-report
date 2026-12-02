# Brand direction (v1)

**Logo (shortened by Lidia, 2026-11-30): "The red box".** A solid maroon block with "The *Sudda* Report" in
newsprint white Playfair Display ("Sudda", Sinhala for a white/foreign person, in italic), closed by a saffron full
stop that is also a setting sun. A serious, recognisable news block; the wink is the sunset full stop.
The box keeps its maroon in dark mode too.
- `public/brand/logo-horizontal.svg`: one-line box, used in the masthead and footer.
- `public/brand/logo-stacked.svg`: three-line box for square spaces and the social share image.
- `public/brand/mark.svg` and `src/app/icon.svg`: the "S." tile for favicon, app icon and social avatars.
- The type in these SVGs is outlined to paths, so they render the same everywhere. Clear space around the box:
  at least the height of the saffron dot.

**Tagline (updated by Lidia, 2026-12-01):** "Independent journalism for people who can read." (`src/lib/site.ts`).

**Colours**
| Token | Hex | Use |
| --- | --- | --- |
| newsprint | `#fbf7ef` | page background |
| ink | `#1b1715` | text |
| maroon | `#7a1f2b` | masthead accent, satire tag, links on hover |
| saffron | `#e8a33d` | the full-stop sun, highlights |
| teal | `#0f6b6b` | category labels, links |
| sunburn | `#e8766a` | warm accent |
| breaking | `#c8102e` (dark `#ff6b6b`) | "Breaking News" category only: nav link, labels, category title |
Dark mode is supported via CSS variables in `globals.css`.

**Type:** Playfair Display (headlines), Source Serif 4 (body), Inter (labels and UI).

**Satire labelling:** a satire notice in the footer and on the About page, `SatiricalArticle`
structured data, "[Satire]" in feeds and meta descriptions, and an About page.

**Images:** free-commercial stock (Unsplash, Pexels, Pixabay), credited on the article, or generated images in one
consistent style. Rules enforced by the database: stock images must record their source page, generated images must
record their prompt, and an image flagged as showing an identifiable real person blocks publication.
Articles with no image show a branded sun-and-waves pattern.
