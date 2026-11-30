import type { Article } from "@/lib/types";

/**
 * Shows the article's image with its credit, or a branded pattern when there is none.
 * Plain <img> on purpose: stock sources vary and we don't want to maintain a host allowlist yet.
 */
export function ArticleImage({ article, priority = false }: { article: Article; priority?: boolean }) {
  const img = article.image;
  if (!img) {
    return (
      <div
        className="placeholder-art aspect-[16/9] w-full"
        role="img"
        aria-label="Illustration placeholder"
      />
    );
  }
  return (
    <figure>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={img.url}
        alt={img.alt}
        className="aspect-[16/9] w-full object-cover"
        loading={priority ? "eager" : "lazy"}
      />
      {(img.credit || img.source_url) && (
        <figcaption className="mt-1 font-ui text-xs text-muted">
          {img.source === "generated" ? "Illustration: generated image" : <>Photo: {img.credit ?? "Unknown"}</>}
          {img.source_url && (
            <>
              {" "}via{" "}
              <a href={img.source_url} className="underline" rel="noopener noreferrer" target="_blank">
                {img.source[0].toUpperCase() + img.source.slice(1)}
              </a>
            </>
          )}
          . Image is illustrative and does not depict anyone in the story.
        </figcaption>
      )}
    </figure>
  );
}
