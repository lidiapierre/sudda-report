import Link from "next/link";
import { formatDate } from "@/components/ArticleCard";
import { StatusBadge } from "@/components/StatusBadge";
import { requireEditor } from "@/lib/auth";
import type { Article, ArticleStatus } from "@/lib/types";
import { signOut } from "./actions";

const TABS: { key: string; label: string; statuses: ArticleStatus[] }[] = [
  { key: "queue", label: "Needs review", statuses: ["in_review"] },
  { key: "approved", label: "Approved", statuses: ["approved"] },
  { key: "sent-back", label: "Sent back", statuses: ["changes_requested", "draft"] },
  { key: "live", label: "Live", statuses: ["published"] },
  { key: "closed", label: "Rejected / archived", statuses: ["rejected", "archived"] },
];

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab = "queue" } = await searchParams;
  const current = TABS.find((t) => t.key === tab) ?? TABS[0];
  const { supabase, user } = await requireEditor();

  const { data, error } = await supabase
    .from("articles")
    .select("*, category:categories(name)")
    .in("status", current.statuses)
    .order("updated_at", { ascending: false })
    .limit(100);
  if (error) throw error;
  const articles = data as unknown as Article[];

  const { count: queueCount } = await supabase
    .from("articles")
    .select("id", { count: "exact", head: true })
    .eq("status", "in_review");

  return (
    <div className="space-y-6">
      <div className="flex items-baseline justify-between">
        <h1 className="text-2xl font-bold">Review queue</h1>
        <form action={signOut} className="text-sm text-muted">
          {user.email} · <button className="underline">Sign out</button>
        </form>
      </div>
      <nav className="flex flex-wrap gap-2 text-sm">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`/admin?tab=${t.key}`}
            className={`rounded-full border px-3 py-1 ${t.key === current.key ? "border-maroon bg-maroon text-newsprint" : "border-rule"}`}
          >
            {t.label}
            {t.key === "queue" && queueCount ? ` (${queueCount})` : ""}
          </Link>
        ))}
      </nav>
      {articles.length === 0 ? (
        <p className="text-muted">Nothing here.</p>
      ) : (
        <ul className="divide-y divide-rule border-y border-rule">
          {articles.map((a) => (
            <li key={a.id} className="flex items-start justify-between gap-4 py-3">
              <div>
                <Link href={`/admin/articles/${a.id}`} className="font-serif text-lg font-semibold hover:text-maroon">
                  {a.headline}
                </Link>
                <p className="text-xs text-muted">
                  {a.category?.name ?? "No category"} · updated {formatDate(a.updated_at)}
                  {a.generation_run_id ? " · drafted by agent" : ""}
                </p>
              </div>
              <StatusBadge status={a.status} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
