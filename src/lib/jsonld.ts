import { site } from "@/lib/site";
import type { Article } from "@/lib/types";

const organizationId = `${site.url}/#organization`;
const websiteId = `${site.url}/#website`;

const organization = {
  "@type": "Organization",
  "@id": organizationId,
  name: site.name,
  url: site.url,
  slogan: site.tagline,
  description: site.description,
  logo: { "@type": "ImageObject", url: `${site.url}/brand/mark.svg` },
};

/** Organization + WebSite for the homepage. */
export function homeJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      organization,
      {
        "@type": "WebSite",
        "@id": websiteId,
        name: site.name,
        alternateName: site.shortName,
        url: site.url,
        description: site.description,
        inLanguage: "en",
        publisher: { "@id": organizationId },
      },
    ],
  };
}

/**
 * Article markup. Typed as both NewsArticle (what search engines understand)
 * and SatiricalArticle (the honest schema.org subtype for satire).
 */
export function articleJsonLd(article: Article) {
  const url = `${site.url}/articles/${article.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": ["NewsArticle", "SatiricalArticle"],
    "@id": `${url}#article`,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
    headline: article.headline,
    description: article.dek ?? article.seo_description ?? undefined,
    image: article.image ? [article.image.url] : undefined,
    datePublished: article.published_at ?? undefined,
    dateModified: article.updated_at ?? article.published_at ?? undefined,
    articleSection: article.category?.name,
    keywords: article.tags.length ? article.tags.join(", ") : undefined,
    inLanguage: "en",
    isAccessibleForFree: true,
    author: { "@type": "Organization", name: site.name, url: site.url },
    publisher: { "@id": organizationId, "@type": "Organization", name: site.name, url: site.url, logo: organization.logo },
  };
}

/** Safe for inline <script>: escape "<" so content can't close the tag. */
export function jsonLdString(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
