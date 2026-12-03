import type { Metadata } from "next";
import { pageSocial } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About & satire disclaimer",
  description: `${site.name} is a satire site. Every story is made up.`,
  alternates: { canonical: "/about" },
  ...pageSocial({
    title: `About · ${site.name}`,
    description: `${site.name} is a satire site. Every story is made up.`,
    path: "/about",
  }),
};

export default function AboutPage() {
  return (
    <div className="prose-article mx-auto max-w-2xl">
      <h1 className="font-display mb-6 text-4xl">About {site.name}</h1>
      <p>
        {site.name} is a satirical news site about life in Sri Lanka as seen through the eyes of the people who
        visit it, move to it, and post about it.
      </p>
      <h2>This is satire</h2>
      <p>
        <strong>Everything published on {site.name} is fiction.</strong> The stories, quotes, people, businesses and
        statistics are invented for comedic purposes. Nothing here is news, and nothing here should be relied on as
        fact or advice. Any resemblance to real people, living or dead, or to real events is coincidental.
      </p>
      <h2>Follow us</h2>
      <p>
        We post on Instagram at{" "}
        <a href={site.instagramUrl} target="_blank" rel="noopener noreferrer">
          {site.instagramHandle}
        </a>
        .
      </p>
      <h2>Images</h2>
      <p>
        Pictures are stock photos (from free sources such as Unsplash, Pexels and Pixabay, credited on each article)
        or generated illustrations. They are illustrative only. We never pair a photo of a real, identifiable person
        with a made-up story.
      </p>
      <h2>Corrections</h2>
      <p>
        If you think something we published could be mistaken for real news, or unfairly targets a real person,
        tell us and we will look at it.
      </p>
    </div>
  );
}
