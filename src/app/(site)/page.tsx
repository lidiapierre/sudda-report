import { ArticleCard } from "@/components/ArticleCard";
import { getLatestArticles } from "@/lib/content";
import { site } from "@/lib/site";

export const revalidate = 300;

export default async function Home() {
  const articles = await getLatestArticles({ limit: 13 });
  if (articles.length === 0) {
    return <p className="py-20 text-center font-ui text-muted">No stories yet. The sun is still rising.</p>;
  }
  const [lead, ...rest] = articles;
  const grid = rest.slice(0, 6);
  const more = rest.slice(6);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.name,
    url: site.url,
    description: site.description,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="grid gap-10 lg:grid-cols-[2fr_1fr]">
        <ArticleCard article={lead} variant="lead" />
        <aside aria-label="More headlines">
          <h2 className="mb-2 font-ui text-xs font-bold uppercase tracking-widest text-maroon">Also making waves</h2>
          {(more.length ? more : grid.slice(0, 4)).map((a) => (
            <ArticleCard key={a.id} article={a} variant="compact" />
          ))}
        </aside>
      </div>
      {grid.length > 0 && (
        <section className="mt-12 grid gap-8 border-t border-rule pt-8 sm:grid-cols-2 lg:grid-cols-3" aria-label="Latest">
          {grid.map((a) => (
            <ArticleCard key={a.id} article={a} />
          ))}
        </section>
      )}
    </>
  );
}
