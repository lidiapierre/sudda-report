import Link from "next/link";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import { formatDate } from "@/components/ArticleCard";
import { ArticleImage } from "@/components/ArticleImage";
import { StatusBadge } from "@/components/StatusBadge";
import { requireEditor } from "@/lib/auth";
import type { Article, ArticleReview, Category } from "@/lib/types";
import { attachImage, reviewArticle, setPublished, updateArticle } from "../../actions";

const input = "mt-1 w-full rounded border border-rule bg-newsprint px-3 py-2 text-sm";
const btn = "rounded px-3 py-2 text-sm font-semibold";

export default async function ReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireEditor();

  const [{ data: articleData }, { data: reviewsData }, { data: categoriesData }] = await Promise.all([
    supabase.from("articles").select("*, category:categories(*), image:images(*)").eq("id", id).maybeSingle(),
    supabase.from("article_reviews").select("*").eq("article_id", id).order("created_at", { ascending: false }),
    supabase.from("categories").select("*").order("sort_order"),
  ]);
  if (!articleData) notFound();
  const article = articleData as unknown as Article;
  const reviews = (reviewsData ?? []) as ArticleReview[];
  const categories = (categoriesData ?? []) as Category[];
  const reviewable = ["in_review", "draft", "changes_requested"].includes(article.status);

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <Link href="/admin" className="text-sm text-muted hover:text-maroon">← Back to queue</Link>
        <StatusBadge status={article.status} />
      </div>

      {/* Preview, as readers would see it */}
      <section className="rounded border border-rule bg-newsprint p-6">
        <p className="mb-2 text-xs uppercase tracking-widest text-teal">{article.category?.name ?? "No category"}</p>
        <h1 className="font-display text-3xl leading-tight">{article.headline}</h1>
        {article.dek && <p className="mt-2 text-lg text-muted">{article.dek}</p>}
        <div className="mt-4"><ArticleImage article={article} /></div>
        <div className="prose-article mt-6 font-serif"><Markdown>{article.body_md}</Markdown></div>
        {article.image_brief && !article.image && (
          <p className="mt-4 rounded bg-paper p-3 text-sm"><strong>Agent&apos;s image idea:</strong> {article.image_brief}</p>
        )}
      </section>

      {/* Decision */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold">Decision</h2>
        {reviewable ? (
          <form action={reviewArticle} className="space-y-3">
            <input type="hidden" name="id" value={article.id} />
            <textarea name="notes" rows={3} placeholder="Notes for the writer (optional)" className={input} />
            <div className="flex flex-wrap gap-2">
              <button name="decision" value="approve_publish" className={`${btn} bg-maroon text-newsprint`}>Approve &amp; publish</button>
              <button name="decision" value="approve" className={`${btn} bg-teal text-newsprint`}>Approve, publish later</button>
              <button name="decision" value="changes_requested" className={`${btn} bg-saffron text-ink`}>Request changes</button>
              <button name="decision" value="rejected" className={`${btn} border border-ink`}>Reject</button>
            </div>
          </form>
        ) : article.status === "approved" || article.status === "archived" ? (
          <form action={setPublished}>
            <input type="hidden" name="id" value={article.id} />
            <input type="hidden" name="publish" value="1" />
            <button className={`${btn} bg-maroon text-newsprint`}>Publish now</button>
          </form>
        ) : article.status === "published" ? (
          <form action={setPublished} className="flex items-center gap-3">
            <input type="hidden" name="id" value={article.id} />
            <input type="hidden" name="publish" value="0" />
            <Link href={`/articles/${article.slug}`} className="text-sm underline">View live</Link>
            <button className={`${btn} border border-ink`}>Unpublish</button>
          </form>
        ) : (
          <p className="text-sm text-muted">This article was rejected.</p>
        )}
        {reviews.length > 0 && (
          <ul className="space-y-1 text-sm text-muted">
            {reviews.map((r) => (
              <li key={r.id}>
                {formatDate(r.created_at)}: <strong>{r.decision.replace("_", " ")}</strong>
                {r.notes ? `. “${r.notes}”` : ""}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Edit */}
      <details className="rounded border border-rule p-4">
        <summary className="cursor-pointer font-bold">Edit text</summary>
        <p className="mt-2 text-xs text-muted">Changing the text of an approved or live article sends it back to review.</p>
        <form action={updateArticle} className="mt-4 space-y-3">
          <input type="hidden" name="id" value={article.id} />
          <label className="block text-sm">Headline<input name="headline" defaultValue={article.headline} className={input} /></label>
          <label className="block text-sm">Standfirst<input name="dek" defaultValue={article.dek ?? ""} className={input} /></label>
          <label className="block text-sm">Slug<input name="slug" defaultValue={article.slug} className={input} /></label>
          <label className="block text-sm">
            Category
            <select name="category_id" defaultValue={article.category_id ?? ""} className={input}>
              <option value="">None</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label className="block text-sm">Body (Markdown)<textarea name="body_md" rows={16} defaultValue={article.body_md} className={`${input} font-mono`} /></label>
          <button className={`${btn} bg-ink text-newsprint`}>Save changes</button>
        </form>
      </details>

      {/* Image */}
      <details className="rounded border border-rule p-4">
        <summary className="cursor-pointer font-bold">{article.image ? "Replace image" : "Add image"}</summary>
        <p className="mt-2 text-xs text-muted">
          Free-commercial stock (Unsplash, Pexels, Pixabay) or a generated image in the house style. Never a photo of a
          real, identifiable person: the site will refuse to publish it.
        </p>
        <form action={attachImage} className="mt-4 grid gap-3 sm:grid-cols-2">
          <input type="hidden" name="id" value={article.id} />
          <label className="block text-sm sm:col-span-2">Image URL<input name="url" type="url" required className={input} /></label>
          <label className="block text-sm sm:col-span-2">Alt text<input name="alt" required className={input} /></label>
          <label className="block text-sm">
            Source
            <select name="source" className={input} defaultValue="unsplash">
              <option value="unsplash">Unsplash</option>
              <option value="pexels">Pexels</option>
              <option value="pixabay">Pixabay</option>
              <option value="generated">Generated</option>
              <option value="own">Our own</option>
            </select>
          </label>
          <label className="block text-sm">Source page URL<input name="source_url" type="url" className={input} /></label>
          <label className="block text-sm">Credit<input name="credit" placeholder="Photographer name" className={input} /></label>
          <label className="block text-sm">License<input name="license" placeholder="Unsplash License" className={input} /></label>
          <label className="block text-sm sm:col-span-2">Generation prompt (generated images only)<input name="generation_prompt" className={input} /></label>
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <input type="checkbox" name="depicts_identifiable_person" /> Shows a real, identifiable person
          </label>
          <button className={`${btn} bg-ink text-newsprint sm:col-span-2 sm:justify-self-start`}>Save image</button>
        </form>
      </details>
    </div>
  );
}
