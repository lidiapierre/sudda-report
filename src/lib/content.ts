import "server-only";
import { sampleArticles, sampleCategories } from "./sample-content";
import { isSupabaseConfigured } from "./supabase/env";
import { createPublicClient } from "./supabase/server";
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
  const categories = await getCategories();
  return categories.find((c) => c.slug === slug) ?? null;
}

export async function getLatestArticles(
  opts: { limit?: number; categorySlug?: string } = {},
): Promise<Article[]> {
  const limit = opts.limit ?? 20;
  if (!isSupabaseConfigured) {
    return sampleArticles
      .filter((a) => !opts.categorySlug || a.category?.slug === opts.categorySlug)
      .slice(0, limit);
  }
  let query = createPublicClient()
    .from("articles")
    .select(opts.categorySlug ? `*, category:categories!inner(*), image:images(*)` : ARTICLE_SELECT)
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(limit);
  if (opts.categorySlug) query = query.eq("category.slug", opts.categorySlug);
  const { data, error } = await query;
  if (error) throw error;
  return data as unknown as Article[];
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
