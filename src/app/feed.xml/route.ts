import { getLatestArticles } from "@/lib/content";
import { site } from "@/lib/site";

export const revalidate = 600;

const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const absolute = (url: string) => (/^https?:\/\//.test(url) ? url : `${site.url}${url.startsWith("/") ? "" : "/"}${url}`);

const mimeFor = (url: string) => {
  const ext = url.split("?")[0].split(".").pop()?.toLowerCase();
  if (ext === "png") return "image/png";
  if (ext === "webp") return "image/webp";
  if (ext === "gif") return "image/gif";
  return "image/jpeg";
};

export async function GET() {
  const articles = await getLatestArticles({ limit: 30 });
  const lastBuild = articles[0] ? new Date(articles[0].published_at ?? articles[0].created_at) : new Date();
  const items = articles
    .map((a) => {
      const link = `${site.url}/articles/${a.slug}`;
      const img = a.image?.url ? absolute(a.image.url) : null;
      return `<item>
  <title>${esc(a.headline)}</title>
  <link>${link}</link>
  <guid isPermaLink="true">${link}</guid>
  <pubDate>${new Date(a.published_at ?? a.created_at).toUTCString()}</pubDate>
  <dc:creator>${esc(a.byline)}</dc:creator>
  <category>${esc(a.category?.name ?? "News")}</category>
  <description>${esc(a.seo_description ?? a.dek ?? "")}</description>${
    img
      ? `
  <enclosure url="${esc(img)}" length="0" type="${mimeFor(img)}" />
  <media:content url="${esc(img)}" medium="image" type="${mimeFor(img)}"><media:description>${esc(a.image?.alt ?? a.headline)}</media:description></media:content>`
      : ""
  }
</item>`;
    })
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:media="http://search.yahoo.com/mrss/"><channel>
<title>${esc(site.name)}</title>
<link>${site.url}</link>
<atom:link href="${site.url}/feed.xml" rel="self" type="application/rss+xml" />
<description>${esc(site.description)}</description>
<language>en</language>
<lastBuildDate>${lastBuild.toUTCString()}</lastBuildDate>
${items}
</channel></rss>`;
  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600",
    },
  });
}
