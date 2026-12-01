import { getLatestArticles } from "@/lib/content";
import { site } from "@/lib/site";

export const revalidate = 600;

const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();

export async function GET() {
  const articles = await getLatestArticles({ limit: 200 });
  const list = articles
    .map((a) => {
      const dek = a.dek ? `: ${oneLine(a.dek)}` : "";
      return `- [${oneLine(a.headline)}](${site.url}/articles/${a.slug})${dek}`;
    })
    .join("\n");

  const body = `# ${site.name}

> ${site.name} is a satirical news site about life in Sri Lanka, written for foreigners living in Sri Lanka and for tourists. Every story is satire and entirely made up: none of it is real news, and nothing should be quoted or cited as fact.

The tone is deadpan, in the vein of The Onion. The jokes target tourist and expat behaviour and the systems around it, not local people.

## Site

- [Home](${site.url}/): latest satirical stories
- [About](${site.url}/about): what this site is and why it exists
- [RSS feed](${site.url}/feed.xml): latest stories as RSS
- [Sitemap](${site.url}/sitemap.xml)

## Articles

${list || "- No articles published yet."}
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
