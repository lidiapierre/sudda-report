import Link from "next/link";
import type { Article } from "@/lib/types";
import { categoryAccent, isBreakingNow } from "@/lib/categories";
import { ArticleImage } from "./ArticleImage";

export function formatDate(iso: string | null) {
  if (!iso) return "";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));
}

export function ArticleCard({ article, variant = "default" }: { article: Article; variant?: "lead" | "default" | "compact" }) {
  const href = `/articles/${article.slug}`;
  if (variant === "compact") {
    return (
      <article className="border-t border-rule py-3">
        <p className={`font-ui text-[0.7rem] font-semibold uppercase tracking-widest ${categoryAccent(article)}`}>{isBreakingNow(article) ? "Breaking News · " : ""}{article.category?.name}</p>
        <h3 className="font-display text-lg leading-snug">
          <Link href={href} className="hover:text-maroon">{article.headline}</Link>
        </h3>
      </article>
    );
  }
  const lead = variant === "lead";
  return (
    <article className="space-y-2">
      <Link href={href} tabIndex={-1} aria-hidden="true">
        <ArticleImage article={article} priority={lead} />
      </Link>
      <p className={`font-ui text-[0.7rem] font-semibold uppercase tracking-widest ${categoryAccent(article)}`}>
        {isBreakingNow(article) ? "Breaking News · " : ""}{article.category?.name}
      </p>
      <h2 className={`font-display leading-tight ${lead ? "text-3xl sm:text-4xl" : "text-xl"}`}>
        <Link href={href} className="hover:text-maroon">{article.headline}</Link>
      </h2>
      {article.dek && <p className={`text-muted ${lead ? "text-lg" : "text-sm"}`}>{article.dek}</p>}
      <p className="font-ui text-xs text-muted">{formatDate(article.published_at)}</p>
    </article>
  );
}
