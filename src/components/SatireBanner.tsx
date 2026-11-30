import Link from "next/link";
import { site } from "@/lib/site";

export function SatireBanner() {
  return (
    <div className="bg-maroon text-newsprint">
      <p className="mx-auto max-w-6xl px-4 py-1.5 text-center font-ui text-xs tracking-wide">
        <strong className="uppercase tracking-widest">Satire</strong> · {site.disclaimerShort.replace(/^Satire\.\s*/, "")}{" "}
        <Link href="/about" className="underline underline-offset-2 hover:text-saffron">
          About us
        </Link>
      </p>
    </div>
  );
}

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
