import { site } from "@/lib/site";

export function SatireLabel() {
  return (
    <span className="inline-block rounded-sm border border-maroon px-1.5 py-0.5 font-ui text-[0.65rem] font-semibold uppercase tracking-widest text-maroon">
      Satire
    </span>
  );
}

export function ArticleDisclaimer() {
  return (
    <aside className="mt-10 border-l-4 border-saffron bg-paper px-4 py-3 font-ui text-sm text-muted" role="note">
      {site.disclaimerArticle}
    </aside>
  );
}
