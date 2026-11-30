import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import { formatDate } from "@/components/ArticleCard";
import { ArticleImage } from "@/components/ArticleImage";
import { Engagement } from "@/components/Engagement";
import { ShareBar } from "@/components/ShareBar";
import { getPublishedArticle } from "@/lib/content";
import { site } from "@/lib/site";

export const revalidate = 300;

// Render on first request, then cache (ISR).
export async function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedArticle(slug);
  if (!article) return {};
  const title = article.seo_title ?? article.headline;
  const description = article.seo_description ?? article.dek ?? site.description;
  return {
    title,
    description: `Satire: ${description}`,
    alternates: { canonical: `/articles/${article.slug}` },
    twitter: { card: "summary_large_image", title, description: `Satire: ${description}`, images: article.image ? [article.image.url] : undefined },
    openGraph: {
      type: "article",
      title,
      description: `Satire: ${description}`,
      publishedTime: article.published_at ?? undefined,
      section: article.category?.name,
      tags: article.tags,
      images: article.image ? [{ url: article.image.url, alt: article.image.alt }] : undefined,
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await getPublishedArticle(slug);
  if (!article) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SatiricalArticle",
    headline: article.headline,
    description: article.dek ?? undefined,
    datePublished: article.published_at,
    dateModified: article.updated_at,
    articleSection: article.category?.name,
    keywords: article.tags.join(", "),
    image: article.image?.url,
    author: { "@type": "Organization", name: site.name },
    publisher: { "@type": "Organization", name: site.name, logo: { "@type": "ImageObject", url: `${site.url}/brand/mark.svg` } },
    mainEntityOfPage: `${site.url}/articles/${article.slug}`,
  };

  return (
    <article className="mx-auto max-w-3xl">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="mb-3 flex items-center gap-3">
        {article.category && (
          <Link
            href={`/category/${article.category.slug}`}
            className="font-ui text-xs font-semibold uppercase tracking-widest text-teal hover:text-maroon"
          >
            {article.category.name}
          </Link>
        )}
      </div>
      <h1 className="font-display text-4xl leading-tight sm:text-5xl">{article.headline}</h1>
      {article.dek && <p className="mt-3 text-xl text-muted">{article.dek}</p>}
      <p className="mt-4 font-ui text-sm text-muted">
        By {article.byline} · <time dateTime={article.published_at ?? undefined}>{formatDate(article.published_at)}</time>
      </p>
      <div className="mt-6">
        <ArticleImage article={article} priority />
      </div>
      <div className="prose-article mt-8">
        <Markdown>{article.body_md}</Markdown>
      </div>
      <div className="mt-8">
        <p className="mb-3 font-ui text-xs font-semibold uppercase tracking-widest text-muted">Share this story</p>
        <ShareBar title={article.headline} url={`${site.url}/articles/${article.slug}`} />
      </div>
      <Engagement slug={article.slug} />
    </article>
  );
}
