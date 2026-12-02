import type { Article, Category } from "./types";

/**
 * Demo content shown only when Supabase isn't configured (local dev, previews).
 * These are layout fixtures, not editorial policy. Real articles come from the
 * database and always pass through the approval queue.
 */
export const sampleCategories: Category[] = [
  { id: "c-breaking", slug: "breaking", name: "Breaking News", description: "Developing stories. Facts may change by the time you finish reading this.", sort_order: 0 },
  { id: "c-surf", slug: "surf", name: "Surf Scene", description: "Line-ups, longboards and the endless search for an uncrowded break.", sort_order: 1 },
  { id: "c-wellness", slug: "wellness", name: "Wellness", description: "Yoga retreats, sound baths and spiritual awakenings at resort prices.", sort_order: 2 },
  { id: "c-expat", slug: "expat-life", name: "Expat Life", description: "Visas, nomads, rent and the people who came for two weeks in 2019.", sort_order: 3 },
  { id: "c-influencers", slug: "influencers", name: "Influencers", description: "Content, collabs and the golden hour economy.", sort_order: 4 },
  { id: "c-tourism", slug: "tourism", name: "Tourism", description: "Visitors, their habits, and the island putting up with them.", sort_order: 5 },
];

const cat = (slug: string) => sampleCategories.find((c) => c.slug === slug)!;

function sample(
  slug: string,
  categorySlug: string,
  headline: string,
  dek: string,
  body: string,
  daysAgo: number,
  tags: string[],
): Article {
  const date = new Date(Date.UTC(2026, 10, 28) - daysAgo * 86_400_000).toISOString();
  const category = cat(categorySlug);
  return {
    id: `sample-${slug}`,
    slug,
    headline,
    dek,
    body_md: body.trim(),
    category_id: category.id,
    category,
    image_id: null,
    image: null,
    image_brief: null,
    tags,
    byline: "Staff Satirist",
    seo_title: null,
    seo_description: null,
    status: "published",
    generation_run_id: null,
    submitted_at: date,
    approved_at: date,
    published_at: date,
    created_at: date,
    updated_at: date,
  };
}

export const sampleArticles: Article[] = [
  sample(
    "surfer-finds-secret-spot-tells-everyone",
    "surf",
    "Man Who Found Secret Surf Spot Bravely Protects It By Posting Exact Coordinates",
    "\"Locals only, obviously,\" says visitor of eleven days.",
    `
**WELIGAMA** — A visiting surfer who discovered a quiet reef break on Tuesday has vowed to keep it secret, a promise he honoured by tagging its exact location in four posts and a reel by Wednesday morning.

"This place is special. It's untouched," he said, standing in a line-up of 46 people who had all seen the reel.

*Sample article: placeholder content for layout and design. It is not part of the editorial line.*
`,
    1,
    ["surfing", "sample"],
  ),
  sample(
    "retreat-offers-silence-for-1200-dollars",
    "wellness",
    "Retreat Offers Guests Chance To Sit Quietly For Just $1,200 A Night",
    "Silence now available in deluxe and garden-view options.",
    `
**ELLA** — A new hilltop retreat is inviting guests to rediscover the ancient practice of sitting still, a service it describes as "transformational" and its accountant describes as "very transformational."

Guests can upgrade to the Premium Stillness package, which includes the same silence but with a eucalyptus towel.

*Sample article: placeholder content for layout and design. It is not part of the editorial line.*
`,
    2,
    ["wellness", "sample"],
  ),
  sample(
    "digital-nomad-tourist-visa-day-1400",
    "expat-life",
    "Digital Nomad Enters Day 1,400 Of Two-Week Holiday",
    "Laptop, cafe and visa run all \"basically the same thing as a career,\" he insists.",
    `
**HIRIKETIYA** — A software consultant who arrived for "a quick fortnight" in 2022 says he is still very much on holiday, which is why he has not looked into what his visa actually says.

"I'm not working, I'm just answering emails from clients in a professional capacity," he explained from his usual cafe table.

*Sample article: placeholder content for layout and design. It is not part of the editorial line.*
`,
    3,
    ["nomads", "visas", "sample"],
  ),
  sample(
    "influencer-golden-hour-shortage",
    "influencers",
    "Influencers Warn Of Critical Golden Hour Shortage As Queue At Nine Arch Bridge Reaches Kandy",
    "\"There's only one sunset and 300 of us,\" says creator.",
    `
**ELLA** — Content creators gathered at a popular viewpoint have called for urgent action after demand for golden hour once again outstripped supply.

*Sample article: placeholder content for layout and design. It is not part of the editorial line.*
`,
    4,
    ["influencers", "sample"],
  ),
  sample(
    "tourist-cultural-respect-checklist",
    "tourism",
    "Tourist Completes Full Cultural Immersion By Learning The Word For 'Discount'",
    "Says he \"really gets the culture now.\"",
    `
**MIRISSA** — After nine days on the island, a visitor says he has reached a deep understanding of local life, having mastered one word and used it 212 times.

*Sample article: placeholder content for layout and design. It is not part of the editorial line.*
`,
    5,
    ["tourists", "sample"],
  ),
];
