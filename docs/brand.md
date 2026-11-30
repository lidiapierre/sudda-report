# Brand direction (v0, easy to change)

**Name styling:** "The *Sudda* Report". "Sudda" (Sinhala for a white/foreign person, the site's affectionate-ironic
insider word) is set in italic maroon Playfair Display; "Report" in upright black. Small tracked-out "THE" above.
Broadsheet masthead with a double rule, so it reads like an old-school newspaper that has clearly had too much sun.

**Logo concept:** a sun wearing tourist sunglasses (`public/brand/mark.svg`, `src/components/Logo.tsx`). It is the
tourist's gaze as the island's sun, and works at favicon size.

**Colours**
| Token | Hex | Use |
| --- | --- | --- |
| newsprint | `#fbf7ef` | page background |
| ink | `#1b1715` | text |
| maroon | `#7a1f2b` | masthead accent, satire tag, links on hover |
| saffron | `#e8a33d` | sun, highlights |
| teal | `#0f6b6b` | category labels, links |
| sunburn | `#e8766a` | warm accent |
Dark mode is supported via CSS variables in `globals.css`.

**Type:** Playfair Display (headlines), Source Serif 4 (body), Inter (labels and UI).

**Satire labelling:** a satire notice in the footer and on the About page, a "Satire" tag and disclaimer on every article, `SatiricalArticle`
structured data, "[Satire]" in feeds and meta descriptions, and an About page.

**Images:** free-commercial stock (Unsplash, Pexels, Pixabay), credited on the article, or generated images in one
consistent style. Rules enforced by the database: stock images must record their source page, generated images must
record their prompt, and an image flagged as showing an identifiable real person blocks publication.
Articles with no image show a branded sun-and-waves pattern.
