import "server-only";
import { sampleArticles, sampleCategories } from "./sample-content";
import { isSupabaseConfigured } from "./supabase/env";
import { createPublicClient } from "./supabase/server";
import { BREAKING_CATEGORY, BREAKING_SLUG, isBreakingNow } from "./categories";
import type { Article, Category } from "./types";

/**
 * Public read layer. Only published articles ever come out of here:
 * RLS limits the anon key to status = 'published', and we filter again.
 * Falls back to sample content when Supabase isn't configured.
 */

const ARTICLE_SELECT = "*, category:categories(*), image:images(*)";

export async function getCategories(): Promise<Category[]> {
  if (!isSupabaseConfigured) return sampleCategories;
  const { data, error } = await createPublicClient()
    .from("categories")
    .select("*")
    .order("sort_order");
  if (error) throw error;
  return data as Category[];
}

export async function getCategory(slug: string): Promise<Category | null> {
  if (slug === BREAKING_SLUG) return BREAKING_CATEGORY;
  const categories = await getCategories();
  return categories.find((c) => c.slug === slug) ?? null;
}

export async function getLatestArticles(
  opts: { limit?: number; categorySlug?: string } = {},
): Promise<Article[]> {
  const limit = opts.limit ?? 20;
  const breakingArchive = opts.categorySlug === BREAKING_SLUG;
  const categorySlug = breakingArchive ? undefined : opts.categorySlug;
  let articles: Article[];
  if (!isSupabaseConfigured) {
    articles = sampleArticles.filter(
      (a) => (!categorySlug || a.category?.slug === categorySlug) && (!breakingArchive || a.breaking_until),
    );
  } else {
    let query = createPublicClient()
      .from("articles")
      .select(categorySlug ? `*, category:categories!inner(*), image:images(*)` : ARTICLE_SELECT)
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(limit);
    if (categorySlug) query = query.eq("category.slug", categorySlug);
    if (breakingArchive) query = query.not("breaking_until", "is", null);
    const { data, error } = await query;
    if (error) throw error;
    articles = data as unknown as Article[];
  }
  // Stories that are still breaking float to the top (stable, so the rest stay newest first).
  const now = Date.now();
  return articles
    .map((a, i) => ({ a, i }))
    .sort((x, y) => Number(isBreakingNow(y.a, now)) - Number(isBreakingNow(x.a, now)) || x.i - y.i)
    .map(({ a }) => a)
    .slice(0, limit);
}

/** True while at least one published story is still breaking (drives the red nav link). */
export async function hasActiveBreaking(): Promise<boolean> {
  if (!isSupabaseConfigured) return false;
  const { count, error } = await createPublicClient()
    .from("articles")
    .select("id", { count: "exact", head: true })
    .eq("status", "published")
    .gt("breaking_until", new Date().toISOString());
  if (error) throw error;
  return (count ?? 0) > 0;
}

export async function getPublishedArticle(slug: string): Promise<Article | null> {
  if (!isSupabaseConfigured) return sampleArticles.find((a) => a.slug === slug) ?? null;
  const { data, error } = await createPublicClient()
    .from("articles")
    .select(ARTICLE_SELECT)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (error) throw error;
  return data as unknown as Article | null;
}
