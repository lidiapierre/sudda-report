import { getLatestArticles } from "@/lib/content";
import { site } from "@/lib/site";

export const revalidate = 600;

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function GET() {
  const articles = await getLatestArticles({ limit: 30 });
  const items = articles
    .map(
      (a) => `<item>
  <title>${esc(a.headline)}</title>
  <link>${site.url}/articles/${a.slug}</link>
  <guid>${site.url}/articles/${a.slug}</guid>
  <pubDate>${new Date(a.published_at ?? a.created_at).toUTCString()}</pubDate>
  <category>${esc(a.category?.name ?? "Satire")}</category>
  <description>${esc(`[Satire] ${a.dek ?? ""}`)}</description>
</item>`,
    )
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>${esc(site.name)}</title>
<link>${site.url}</link>
<description>${esc(site.description)}</description>
<language>en</language>
${items}
</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
