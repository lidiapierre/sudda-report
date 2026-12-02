import type { MetadataRoute } from "next";
import { getCategories, getLatestArticles } from "@/lib/content";
import { site } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, categories] = await Promise.all([getLatestArticles({ limit: 1000 }), getCategories()]);
  return [
    { url: site.url, changeFrequency: "daily", priority: 1 },
    { url: `${site.url}/about`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${site.url}/category/breaking`, changeFrequency: "daily" as const, priority: 0.5 },
    ...categories.map((c) => ({ url: `${site.url}/category/${c.slug}`, changeFrequency: "daily" as const, priority: 0.6 })),
    ...articles.map((a) => ({
      url: `${site.url}/articles/${a.slug}`,
      lastModified: a.updated_at,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
