import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/ArticleCard";
import { pageSocial } from "@/lib/seo";
import { site } from "@/lib/site";
import { BREAKING_SLUG } from "@/lib/categories";
import { getCategory, getLatestArticles } from "@/lib/content";

export const revalidate = 300;

// Render on first request, then cache (ISR).
export async function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) return {};
  return {
    title: category.name,
    description: category.description ?? site.description,
    alternates: { canonical: `/category/${category.slug}` },
    ...pageSocial({
      title: `${category.name} · ${site.name}`,
      description: category.description ?? site.description,
      path: `/category/${category.slug}`,
    }),
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) notFound();
  const articles = await getLatestArticles({ categorySlug: slug, limit: 30 });

  return (
    <>
      <header className="mb-8 border-b border-rule pb-4">
        <h1 className={`font-display text-4xl ${category.slug === BREAKING_SLUG ? "text-breaking" : ""}`}>{category.name}</h1>
        {category.description && <p className="mt-2 text-muted">{category.description}</p>}
      </header>
      {articles.length === 0 ? (
        <p className="font-ui text-muted">Nothing here yet.</p>
      ) : (
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((a) => (
            <ArticleCard key={a.id} article={a} />
          ))}
        </div>
      )}
    </>
  );
}
