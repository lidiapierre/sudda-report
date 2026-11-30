"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Comment = { id: string; name: string; body: string; created_at: string };

const TOKEN_KEY = "sr_anon";

function getToken(): string {
  try {
    let t = localStorage.getItem(TOKEN_KEY);
    if (!t || !/^[A-Za-z0-9_-]{16,64}$/.test(t)) {
      t = crypto.randomUUID().replace(/-/g, "") + Math.random().toString(36).slice(2, 10);
      localStorage.setItem(TOKEN_KEY, t);
    }
    return t;
  } catch {
    return "";
  }
}

function ago(iso: string) {
  const s = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

const field =
  "w-full rounded-md border border-rule bg-newsprint px-3 py-2 font-ui text-base text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-teal";

export function Engagement({ slug }: { slug: string }) {
  const [likes, setLikes] = useState(0);
  const [liked, setLiked] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [token, setToken] = useState("");
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const shownAt = useRef(0);

  useEffect(() => {
    const t = getToken();
    /* eslint-disable react-hooks/set-state-in-effect -- reading localStorage must happen after hydration */
    setToken(t);
    shownAt.current = Date.now();
    try {
      setName(localStorage.getItem("sr_name") ?? "");
    } catch {}
    /* eslint-enable react-hooks/set-state-in-effect */
    fetch(`/api/engagement?slug=${encodeURIComponent(slug)}&t=${encodeURIComponent(t)}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        setLikes(d.likes ?? 0);
        setLiked(Boolean(d.liked));
        setComments(d.comments ?? []);
      })
      .catch(() => {});
  }, [slug]);

  const toggleLike = useCallback(async () => {
    if (!token) return;
    const was = liked;
    setLiked(!was); // optimistic
    setLikes((n) => Math.max(0, n + (was ? -1 : 1)));
    try {
      const r = await fetch("/api/like", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, token }),
      });
      const d = await r.json();
      if (d.ok) {
        setLiked(d.liked);
        setLikes(d.likes);
      } else throw new Error();
    } catch {
      setLiked(was);
      setLikes((n) => Math.max(0, n + (was ? 1 : -1)));
    }
  }, [liked, slug, token]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setMsg(null);
    try {
      const r = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, token, name, body, website, elapsed: Date.now() - shownAt.current }),
      });
      const d = await r.json();
      if (!d.ok) {
        setMsg({ kind: "err", text: d.error ?? "Couldn't post that." });
      } else {
        try {
          localStorage.setItem("sr_name", name);
        } catch {}
        setBody("");
        if (d.status === "visible" && d.comment) {
          setComments((c) => [...c, d.comment]);
          setMsg({ kind: "ok", text: "Posted." });
        } else if (d.status === "pending") {
          setMsg({ kind: "ok", text: "Thanks. Your comment is waiting for a quick look before it appears." });
        } else {
          setMsg({ kind: "ok", text: "Posted." });
        }
      }
    } catch {
      setMsg({ kind: "err", text: "Network hiccup. Try again." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-10 border-t border-rule pt-6" aria-labelledby="comments-h">
      <button
        type="button"
        onClick={toggleLike}
        aria-pressed={liked}
        className={`inline-flex h-11 items-center gap-2 rounded-full border px-5 font-ui text-sm font-semibold transition active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal ${
          liked ? "border-maroon bg-maroon text-white" : "border-rule bg-paper text-ink hover:border-maroon hover:text-maroon"
        }`}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill={liked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M12 21s-7-4.6-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.4-9.5 9-9.5 9z" />
        </svg>
        {liked ? "Liked" : "Like"} · {likes}
      </button>

      <h2 id="comments-h" className="mt-8 font-display text-2xl">
        Comments{comments.length > 0 && <span className="text-muted"> ({comments.length})</span>}
      </h2>

      <form onSubmit={submit} className="mt-4 space-y-3 rounded-lg border border-rule bg-paper p-4">
        <input
          className={field}
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={40}
          placeholder="Name (optional)"
          autoComplete="nickname"
          aria-label="Name (optional)"
        />
        <textarea
          className={`${field} min-h-24 resize-y`}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          maxLength={1000}
          required
          placeholder="Add a comment. No links please."
          aria-label="Comment"
        />
        {/* Honeypot: hidden from people, irresistible to bots */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            Website
            <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </label>
        </div>
        <div className="flex items-center justify-between gap-3">
          <p role="status" className={`font-ui text-sm ${msg?.kind === "err" ? "text-maroon" : "text-teal"}`}>
            {msg?.text}
          </p>
          <button
            type="submit"
            disabled={busy || body.trim().length < 2}
            className="rounded-md bg-maroon px-5 py-2 font-ui text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
          >
            {busy ? "Posting…" : "Post comment"}
          </button>
        </div>
      </form>

      <ul className="mt-6 space-y-5">
        {comments.map((c) => (
          <li key={c.id} className="border-b border-rule pb-5 last:border-0">
            <p className="font-ui text-sm">
              <strong>{c.name}</strong> <span className="text-muted">· {ago(c.created_at)}</span>
            </p>
            <p className="mt-1 whitespace-pre-wrap break-words text-lg leading-snug">{c.body}</p>
          </li>
        ))}
        {comments.length === 0 && <li className="font-ui text-sm text-muted">No comments yet. Be the first.</li>}
      </ul>
    </section>
  );
}
