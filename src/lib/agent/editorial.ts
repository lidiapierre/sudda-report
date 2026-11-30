import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";

const dir = path.join(process.cwd(), "editorial");

export interface EditorialBrief {
  styleGuide: string;
  themes: string;
  /** Changes whenever the editorial files change; stored on each generation run. */
  version: string;
  ready: boolean;
}

function frontMatterStatus(md: string) {
  return md.match(/^---[\s\S]*?status:\s*(\S+)[\s\S]*?---/)?.[1] ?? null;
}

async function hash(text: string) {
  const { createHash } = await import("node:crypto");
  return createHash("sha256").update(text).digest("hex").slice(0, 12);
}

export async function loadEditorialBrief(): Promise<EditorialBrief> {
  const [styleGuide, themes] = await Promise.all([
    readFile(path.join(dir, "style-guide.md"), "utf8"),
    readFile(path.join(dir, "themes.md"), "utf8"),
  ]);
  return {
    styleGuide,
    themes,
    version: await hash(styleGuide + themes),
    ready: frontMatterStatus(styleGuide) !== "placeholder",
  };
}
