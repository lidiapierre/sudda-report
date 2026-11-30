-- The Sudda Report: initial schema
-- Core rule: no article can reach status 'published' without an approval
-- from an editor (Lidia). This is enforced in the database, not just the UI.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------
create type article_status as enum (
  'draft',              -- being written (by the agent or by hand)
  'in_review',          -- waiting in the approval queue
  'changes_requested',  -- editor sent it back with notes
  'approved',           -- approved, not yet live
  'published',          -- live on the public site
  'rejected',           -- killed
  'archived'            -- unpublished after going live
);

create type review_decision as enum ('approved', 'changes_requested', 'rejected');

create type image_source as enum ('unsplash', 'pexels', 'pixabay', 'generated', 'own');

create type generation_status as enum ('running', 'succeeded', 'failed', 'refused');

-- ---------------------------------------------------------------------------
-- Editors (allowlist of people who can review and publish)
-- ---------------------------------------------------------------------------
create table editors (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

create or replace function is_editor() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from editors where user_id = auth.uid());
$$;

-- ---------------------------------------------------------------------------
-- Categories
-- ---------------------------------------------------------------------------
create table categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  description text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Images (stock or generated). Every image records where it came from.
-- ---------------------------------------------------------------------------
create table images (
  id uuid primary key default gen_random_uuid(),
  url text not null,
  alt text not null,
  source image_source not null,
  source_url text,            -- page on Unsplash / Pexels / Pixabay
  credit text,                -- photographer name, or "Generated"
  license text,               -- e.g. "Unsplash License"
  generation_prompt text,     -- for generated images
  -- Never pair a real, identifiable person's photo with a fake story.
  depicts_identifiable_person boolean not null default false,
  created_at timestamptz not null default now(),
  check (source <> 'generated' or generation_prompt is not null),
  check (source = 'generated' or source = 'own' or source_url is not null)
);

-- ---------------------------------------------------------------------------
-- Generation runs (one per copywriting-agent call)
-- ---------------------------------------------------------------------------
create table generation_runs (
  id uuid primary key default gen_random_uuid(),
  model text not null,
  prompt_version text not null,
  brief jsonb not null default '{}'::jsonb,
  status generation_status not null default 'running',
  input_tokens int,
  output_tokens int,
  error text,
  created_at timestamptz not null default now(),
  finished_at timestamptz
);

-- ---------------------------------------------------------------------------
-- Articles
-- ---------------------------------------------------------------------------
create table articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  headline text not null,
  dek text,                               -- standfirst / subheadline
  body_md text not null,
  category_id uuid references categories (id) on delete set null,
  image_id uuid references images (id) on delete set null,
  image_brief text,                       -- agent's suggestion for an image
  tags text[] not null default '{}',
  byline text not null default 'Staff Satirist',
  seo_title text,
  seo_description text,
  status article_status not null default 'draft',
  generation_run_id uuid references generation_runs (id) on delete set null,
  submitted_at timestamptz,
  approved_at timestamptz,
  approved_by uuid references editors (user_id),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index articles_status_idx on articles (status);
create index articles_published_idx on articles (published_at desc) where status = 'published';
create index articles_category_idx on articles (category_id);

create table article_reviews (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references articles (id) on delete cascade,
  reviewer_id uuid not null references editors (user_id),
  decision review_decision not null,
  notes text,
  created_at timestamptz not null default now()
);

create index article_reviews_article_idx on article_reviews (article_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Guard rails (trigger)
-- ---------------------------------------------------------------------------
create or replace function articles_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.updated_at := now();

  -- Editing the text of an approved or live article sends it back to review.
  if tg_op = 'UPDATE'
     and old.status in ('approved', 'published')
     and new.status = old.status
     and (new.headline, coalesce(new.dek, ''), new.body_md)
         is distinct from (old.headline, coalesce(old.dek, ''), old.body_md) then
    new.status := 'in_review';
    new.approved_at := null;
    new.approved_by := null;
  end if;

  if new.status = 'in_review' and new.submitted_at is null then
    new.submitted_at := now();
  end if;

  if new.status in ('approved', 'published') then
    if new.approved_by is null or new.approved_at is null then
      raise exception 'Article % cannot be %: it has no editor approval', new.slug, new.status;
    end if;
    if not exists (
      select 1 from article_reviews r
      where r.article_id = new.id
        and r.reviewer_id = new.approved_by
        and r.decision = 'approved'
    ) then
      raise exception 'Article % cannot be %: no approving review on record', new.slug, new.status;
    end if;
  end if;

  if new.status = 'published' then
    if new.image_id is not null and exists (
      select 1 from images i where i.id = new.image_id and i.depicts_identifiable_person
    ) then
      raise exception 'Article % uses a photo of an identifiable real person', new.slug;
    end if;
    if new.published_at is null then
      new.published_at := now();
    end if;
  end if;

  -- Leaving the approved/published states clears the approval.
  if new.status not in ('approved', 'published', 'archived') then
    new.approved_at := null;
    new.approved_by := null;
  end if;

  return new;
end;
$$;

create trigger articles_guard
before insert or update on articles
for each row execute function articles_guard();

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------
alter table editors enable row level security;
alter table categories enable row level security;
alter table images enable row level security;
alter table generation_runs enable row level security;
alter table articles enable row level security;
alter table article_reviews enable row level security;

-- Public (anon) can read categories, images, and published articles only.
create policy "public read categories" on categories for select using (true);
create policy "public read images" on images for select using (true);
create policy "public read published articles" on articles
  for select using (status = 'published');

-- Editors can do everything except bypass the trigger.
create policy "editors read self" on editors for select using (user_id = auth.uid());
create policy "editors manage categories" on categories for all using (is_editor()) with check (is_editor());
create policy "editors manage images" on images for all using (is_editor()) with check (is_editor());
create policy "editors read runs" on generation_runs for select using (is_editor());
create policy "editors read articles" on articles for select using (is_editor());
create policy "editors write articles" on articles for update using (is_editor()) with check (is_editor());
create policy "editors insert articles" on articles for insert with check (is_editor());
create policy "editors read reviews" on article_reviews for select using (is_editor());
create policy "editors write own reviews" on article_reviews
  for insert with check (is_editor() and reviewer_id = auth.uid());

-- The copywriting agent writes with the service role key (bypasses RLS),
-- but the trigger above still stops it from publishing anything.
