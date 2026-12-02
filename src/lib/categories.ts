// Per-category accent. Categories live in the database without a colour column, so the few that need
// their own look are keyed by slug here. Full class names so Tailwind can see them.
export function categoryAccent(slug: string | null | undefined): string {
  return slug === "breaking" ? "text-breaking" : "text-teal";
}
