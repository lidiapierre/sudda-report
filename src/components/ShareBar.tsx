"use client";

import { useState, useSyncExternalStore } from "react";

const btn =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full border border-rule bg-paper px-3 sm:h-10 sm:px-4 font-ui text-sm font-medium text-ink transition hover:border-maroon hover:text-maroon active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal";

const primary =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-maroon px-6 font-ui text-sm font-semibold text-white transition hover:opacity-90 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal col-span-4 sm:col-span-1";

const svg = { width: 18, height: 18, viewBox: "0 0 24 24", "aria-hidden": true, className: "shrink-0" } as const;

const icons = {
  share: (
    <svg {...svg} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
    </svg>
  ),
  link: (
    <svg {...svg} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
    </svg>
  ),
  check: (
    <svg {...svg} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  ),
  whatsapp: (
    <svg {...svg} fill="currentColor">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.2-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.3.4c-.1.1-.3.3-.1.6.2.3.7 1.2 1.5 1.9 1 .9 1.9 1.2 2.2 1.3.3.1.4.1.6-.1l.8-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.8-.1 1.4z" />
    </svg>
  ),
  x: (
    <svg {...svg} fill="currentColor">
      <path d="M17.8 3H21l-7 8 8.2 10.9h-6.4l-5-6.6L5 21H1.8l7.5-8.5L1.4 3H8l4.5 6 5.3-6zm-1.1 16.9h1.8L7.1 4.9H5.2l11.5 15z" />
    </svg>
  ),
  facebook: (
    <svg {...svg} fill="currentColor">
      <path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.3v7A10 10 0 0 0 22 12z" />
    </svg>
  ),
};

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

  const lbl = (t: string) => <span className="hidden sm:inline">{t}</span>;
  const ext = { target: "_blank", rel: "noopener noreferrer", className: btn } as const;

  return (
    <div className="grid grid-cols-4 gap-2 sm:flex sm:flex-wrap" role="group" aria-label="Share this article">
      {canNative && (
        <button
          type="button"
          className={primary}
          onClick={() => navigator.share({ title, text: title, url: url(base, "native") }).catch(() => {})}
        >
          {icons.share} Share
        </button>
      )}
      <a {...ext} aria-label="Share on WhatsApp" title="WhatsApp" href={`https://wa.me/?text=${text}%20${encodeURIComponent(url(base, "whatsapp"))}`}>
        {icons.whatsapp} {lbl("WhatsApp")}
      </a>
      <a {...ext} aria-label="Share on X" title="X" href={`https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent(url(base, "x"))}`}>
        {icons.x} {lbl("X")}
      </a>
      <a {...ext} aria-label="Share on Facebook" title="Facebook" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url(base, "facebook"))}`}>
        {icons.facebook} {lbl("Facebook")}
      </a>
      <button type="button" className={`${btn} ${copied ? "border-teal text-teal" : ""}`} onClick={copy} aria-label="Copy link" title="Copy link">
        {copied ? icons.check : icons.link} {lbl(copied ? "Copied" : "Copy link")}
      </button>
      <span className="sr-only" role="status">{copied ? "Link copied" : ""}</span>
    </div>
  );
}
