-- "Breaking" is a flag with an expiry, not a category: a story keeps its own category and is
-- labelled Breaking News only until breaking_until passes. Not-null means it appears in the Breaking archive.
alter table articles add column if not exists breaking_until timestamptz;
create index if not exists articles_breaking_idx on articles (breaking_until) where breaking_until is not null;
