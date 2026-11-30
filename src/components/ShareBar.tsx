"use client";

import { useState, useSyncExternalStore } from "react";

const btn =
  "inline-flex h-10 items-center gap-2 rounded-full border border-rule bg-paper px-4 font-ui text-sm font-medium text-ink transition hover:border-maroon hover:text-maroon focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal";

function url(base: string, source: string) {
  return `${base}?utm_source=${source}&utm_medium=share`;
}

const noop = () => () => {};

export function ShareBar({ title, url: base }: { title: string; url: string }) {
  const canNative = useSyncExternalStore(noop, () => typeof navigator.share === "function", () => false);
  const [copied, setCopied] = useState(false);
  const text = encodeURIComponent(title);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url(base, "copy"));
    } catch {
      const el = document.createElement("textarea");
      el.value = url(base, "copy");
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      el.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Share this article">
      {canNative && (
        <button
          type="button"
          className={btn}
          onClick={() => navigator.share({ title, url: url(base, "native") }).catch(() => {})}
        >
          Share
        </button>
      )}
      <a className={btn} target="_blank" rel="noopener noreferrer"
        href={`https://wa.me/?text=${text}%20${encodeURIComponent(url(base, "whatsapp"))}`}>
        WhatsApp
      </a>
      <a className={btn} target="_blank" rel="noopener noreferrer"
        href={`https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent(url(base, "x"))}`}>
        X
      </a>
      <a className={btn} target="_blank" rel="noopener noreferrer"
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url(base, "facebook"))}`}>
        Facebook
      </a>
      <button type="button" className={btn} onClick={copy} aria-live="polite">
        {copied ? "Link copied" : "Copy link"}
        <span className="hidden text-xs text-muted sm:inline">(for Instagram)</span>
      </button>
    </div>
  );
}
