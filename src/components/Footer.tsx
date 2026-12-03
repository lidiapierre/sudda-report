import Link from "next/link";
import { site } from "@/lib/site";
import { Wordmark } from "./Logo";

export function Footer() {
  return (
    <footer className="mt-16 border-t-4 border-double border-ink bg-paper">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 font-ui text-sm sm:grid-cols-[1fr_auto]">
        <div className="space-y-3">
          <Wordmark size="sm" />
          <p className="max-w-xl text-xs leading-snug text-muted">
            <strong className="text-ink">{site.name} is a satire publication.</strong> Every article is fiction written for
            entertainment. Names, quotes and events are invented, and nothing here should be read as news or advice.
          </p>
        </div>
        <ul className="flex gap-4 sm:flex-col sm:text-right">
          <li><Link href="/about" className="hover:text-maroon">About &amp; disclaimer</Link></li>
          <li><a href={site.instagramUrl} target="_blank" rel="noopener noreferrer" className="hover:text-maroon">Instagram</a></li>
          <li><Link href="/feed.xml" className="hover:text-maroon">RSS</Link></li>
        </ul>
      </div>
      <p className="pb-6 text-center font-ui text-xs text-muted">© {new Date().getFullYear()} {site.name}</p>
    </footer>
  );
}
