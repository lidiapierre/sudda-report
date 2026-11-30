# Editorial

This folder is the copywriting agent's brief. The agent reads these files on every run, so changing them changes
what it writes. No code change is needed.

| File | What it is | Status |
| --- | --- | --- |
| `style-guide.md` | Voice, tone, headlines, structure, bylines, red lines, safety check | Active, agreed with Lidia 2026-11-30 |
| `examples.md` | Five approved sample articles for calibration | Approved for tone 2026-11-30 |
| `themes.md` | Topics the agent may pitch and write about, plus approved headline ideas | Active |

The agent refuses to run while `style-guide.md` still has `status: placeholder` in its front matter, so nothing gets
drafted against an editorial policy nobody has agreed.

Every draft still lands in the review queue at `/admin`. Nothing publishes without an editor's approval.

## Daily article flow (Lidia, 2026-11-30)

1. Claude proposes 5 headlines; Lidia picks one.
2. Claude writes the article (Opus 5.5); Lidia says if it looks good or asks for edits.
3. Claude finds 3 free-licence, genuinely Sri Lankan cover photos (no identifiable people); Lidia picks one.
4. Her photo pick is the approval: Claude publishes. Details in `.claude/skills/write-article/SKILL.md`.
