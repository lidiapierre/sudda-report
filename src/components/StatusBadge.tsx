import type { ArticleStatus } from "@/lib/types";

const styles: Record<ArticleStatus, string> = {
  draft: "bg-rule text-ink",
  in_review: "bg-saffron text-ink",
  changes_requested: "bg-sunburn text-ink",
  approved: "bg-teal text-newsprint",
  published: "bg-maroon text-newsprint",
  rejected: "bg-ink text-newsprint",
  archived: "bg-paper text-muted border border-rule",
};

export function StatusBadge({ status }: { status: ArticleStatus }) {
  return (
    <span className={`inline-block rounded px-2 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wider ${styles[status]}`}>
      {status.replace("_", " ")}
    </span>
  );
}
