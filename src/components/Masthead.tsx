import Link from "next/link";
import { hasActiveBreaking, getCategories } from "@/lib/content";
import { site } from "@/lib/site";
import { Wordmark } from "./Logo";

export async function Masthead() {
  const [categories, breaking] = await Promise.all([getCategories(), hasActiveBreaking()]);
  const today = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Colombo",
  }).format(new Date());

  return (
    <header className="border-b-4 border-double border-ink">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-4 pb-4 pt-6 text-center">
        <Link href="/" aria-label={`${site.name} home`}>
          <Wordmark />
        </Link>
        <p className="font-ui text-xs text-muted">
          {today}
          <span className="hidden sm:inline"> · </span>
          <span className="block italic sm:inline">{site.tagline}</span>
        </p>
      </div>
      <nav aria-label="Sections" className="border-t border-rule">
        <ul className="mx-auto flex max-w-6xl gap-5 overflow-x-auto px-4 py-2 font-ui text-sm font-medium sm:justify-center">
          {breaking && (
            <li className="shrink-0">
              <Link href="/category/breaking" className="font-bold uppercase tracking-wide text-breaking hover:opacity-80">
                Breaking News
              </Link>
            </li>
          )}
          {categories.map((c) => (
            <li key={c.id} className="shrink-0">
              <Link href={`/category/${c.slug}`} className="hover:text-maroon">
                {c.name}
              </Link>
            </li>
          ))}
          <li className="shrink-0">
            <a href={site.instagramUrl} target="_blank" rel="noopener noreferrer" className="hover:text-maroon">
              Instagram
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
