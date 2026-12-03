// Single source of truth for the canonical origin. Set NEXT_PUBLIC_SITE_URL when the domain changes;
// otherwise fall back to the Vercel production domain, then localhost.
const rawUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const site = {
  name: "The Sudda Report",
  shortName: "Sudda Report",
  tagline: "Independent journalism for people who can read.",
  description:
    "The Sudda Report is a satirical news site about life in Sri Lanka for expats, digital nomads and tourists. Everything here is made up.",
  url: rawUrl.replace(/\/+$/, ""),
  instagramUrl: "https://www.instagram.com/thesuddareport/",
  instagramHandle: "@thesuddareport",
  locale: "en_LK",
  disclaimerShort: "Satire. Every story on this site is made up.",
};
