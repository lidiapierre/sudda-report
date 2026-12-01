import type { Metadata } from "next";
import { site } from "@/lib/site";

/**
 * Open Graph + Twitter metadata in one place. Next replaces (not merges) a
 * child's `openGraph` object, so every page must restate siteName/locale.
 * `path` is relative; metadataBase (site.url) makes it absolute.
 */
export function pageSocial(opts: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  image?: { url: string; alt?: string | null } | null;
  article?: { publishedTime?: string; modifiedTime?: string; section?: string; tags?: string[] };
}): Pick<Metadata, "openGraph" | "twitter"> {
  // The root opengraph-image file is dropped once a page sets its own openGraph,
  // so fall back to it explicitly.
  const images = [
    opts.image
      ? { url: opts.image.url, alt: opts.image.alt ?? opts.title }
      : { url: `${site.url}/opengraph-image`, width: 1200, height: 630, alt: `${site.name}: ${site.tagline}` },
  ];
  return {
    openGraph: {
      type: opts.type ?? "website",
      siteName: site.name,
      locale: site.locale,
      url: opts.path,
      title: opts.title,
      description: opts.description,
      images,
      ...(opts.type === "article" ? opts.article : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: opts.title,
      description: opts.description,
      images: images.map((i) => i.url),
    },
  };
}
