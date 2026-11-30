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
