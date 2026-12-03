import type { Article, Category } from "./types";

// NOTE: production once served a stale build that predated this flag (out-of-order deploys); redeploying main fixes it.
// Breaking News is a flag with an expiry on an article (articles.breaking_until), not a category, so a story
// keeps its own category. /category/breaking is a virtual page listing every story that was ever flagged.
export const BREAKING_SLUG = "breaking";
export const BREAKING_CATEGORY: Category = {
  id: "breaking",
  slug: BREAKING_SLUG,
  name: "Breaking News",
  description: "Developing stories. Facts may change by the time you finish reading this.",
  sort_order: 0,
};

export function isBreakingNow(article: Pick<Article, "breaking_until">, now = Date.now()): boolean {
  return !!article.breaking_until && new Date(article.breaking_until).getTime() > now;
}

/** Colour class for the category label: red only while the story is still breaking. */
export function categoryAccent(article: Pick<Article, "breaking_until">): string {
  return isBreakingNow(article) ? "text-breaking" : "text-teal";
}
