-- Reader engagement: anonymous likes and comments, no accounts.
-- All access goes through SECURITY DEFINER functions. The tables have RLS on
-- and no policies, and anon/authenticated have no table privileges, so the
-- anon key can only do what the functions allow: add a like or a comment and
-- read visible comments. Hashes of tokens/IPs never leave the database.

create table app_secrets (
  name text primary key,
  value text not null
);
alter table app_secrets enable row level security;
insert into app_secrets (name, value)
values ('hash_salt', encode(gen_random_bytes(24), 'hex'))
on conflict do nothing;

create table article_likes (
  article_id uuid not null references articles (id) on delete cascade,
  token_hash text not null,
  ip_hash text,
  active boolean not null default true,   -- false = the reader un-liked
  created_at timestamptz not null default now(),
  primary key (article_id, token_hash)
);
create index article_likes_ip_idx on article_likes (ip_hash, created_at desc);
create index article_likes_token_idx on article_likes (token_hash, created_at desc);

create type comment_status as enum ('visible', 'pending', 'hidden');

create table comments (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references articles (id) on delete cascade,
  display_name text not null default 'Anonymous' check (char_length(display_name) <= 40),
  body text not null check (char_length(body) between 2 and 1000),
  status comment_status not null default 'visible',
  flag_reason text,           -- why it is pending (or why it was hidden)
  token_hash text not null,
  ip_hash text,
  created_at timestamptz not null default now()
);
create index comments_article_idx on comments (article_id, created_at) where status = 'visible';
create index comments_status_idx on comments (status, created_at);
create index comments_token_idx on comments (token_hash, created_at desc);
create index comments_ip_idx on comments (ip_hash, created_at desc);

-- Words that send a comment to the moderation queue (matched as whole words,
-- case-insensitive, after undoing simple letter swaps like 0->o, $->s).
create table comment_filter_terms (
  term text primary key,
  kind text not null default 'abuse'
);
insert into comment_filter_terms (term, kind) values
  ('fuck','profanity'),('fucking','profanity'),('shit','profanity'),('bitch','profanity'),
  ('cunt','profanity'),('asshole','profanity'),('bastard','profanity'),('dick','profanity'),
  ('nigger','hate'),('nigga','hate'),('paki','hate'),('chink','hate'),('coon','hate'),
  ('kike','hate'),('faggot','hate'),('fag','hate'),('retard','hate'),('tranny','hate'),
  ('spic','hate'),('wetback','hate'),('kys','abuse'),('kill yourself','abuse'),
  ('go back to your country','hate'),('rape','abuse')
on conflict do nothing;

alter table comments enable row level security;
alter table article_likes enable row level security;
alter table comment_filter_terms enable row level security;
revoke all on app_secrets, article_likes, comments, comment_filter_terms from anon, authenticated;
-- No policies on purpose: only the functions below (and the service role) touch these.

-- ---------------------------------------------------------------------------
create or replace function _hash(p text) returns text
language sql stable security definer set search_path = public, extensions as $$
  select encode(digest((select value from app_secrets where name = 'hash_salt') || coalesce(p, ''), 'sha256'), 'hex');
$$;
revoke all on function _hash(text) from public, anon, authenticated;

create or replace function engagement(p_slug text, p_token text default null)
returns jsonb
language plpgsql stable security definer set search_path = public, extensions as $$
declare
  a_id uuid;
  th text;
begin
  select id into a_id from articles where slug = p_slug and status = 'published';
  if a_id is null then return null; end if;
  th := case when p_token is not null and char_length(p_token) between 16 and 64 then _hash(p_token) end;
  return jsonb_build_object(
    'likes', (select count(*) from article_likes where article_id = a_id and active),
    'liked', exists (select 1 from article_likes where article_id = a_id and token_hash = th and active),
    'comments', coalesce((
      select jsonb_agg(jsonb_build_object('id', c.id, 'name', c.display_name, 'body', c.body, 'created_at', c.created_at) order by c.created_at)
      from (select * from comments where article_id = a_id and status = 'visible' order by created_at desc limit 200) c
    ), '[]'::jsonb)
  );
end $$;

-- One like per device (token). Calling again un-likes.
create or replace function toggle_like(p_slug text, p_token text, p_ip text default null)
returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  a_id uuid;
  th text;
  ih text;
  was_active boolean;
  now_active boolean;
begin
  if p_token is null or char_length(p_token) not between 16 and 64 then
    return jsonb_build_object('ok', false, 'error', 'bad_token');
  end if;
  select id into a_id from articles where slug = p_slug and status = 'published';
  if a_id is null then return jsonb_build_object('ok', false, 'error', 'not_found'); end if;
  th := _hash(p_token);
  ih := case when p_ip is null or p_ip = '' then null else _hash(p_ip) end;

  select active into was_active from article_likes where article_id = a_id and token_hash = th;
  if was_active is null or not was_active then
    -- Rate limits against like farming (rotating tokens from one IP, or one token across articles).
    if (select count(*) from article_likes where token_hash = th and active and created_at > now() - interval '1 hour') >= 40
       or (ih is not null and (select count(*) from article_likes where ip_hash = ih and active and created_at > now() - interval '1 hour') >= 60) then
      return jsonb_build_object('ok', false, 'error', 'rate_limited');
    end if;
  end if;
  if was_active is null then
    insert into article_likes (article_id, token_hash, ip_hash) values (a_id, th, ih);
    now_active := true;
  else
    now_active := not was_active;
    update article_likes set active = now_active where article_id = a_id and token_hash = th;
  end if;
  return jsonb_build_object('ok', true, 'liked', now_active,
    'likes', (select count(*) from article_likes where article_id = a_id and active));
end $$;

create or replace function post_comment(
  p_slug text, p_token text, p_ip text, p_name text, p_body text,
  p_hp text default null, p_elapsed_ms int default null
) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  a_id uuid;
  th text;
  ih text;
  nm text;
  bd text;
  norm text;
  status_ comment_status := 'visible';
  reason text;
  hit text;
  new_id uuid;
  ts timestamptz;
begin
  -- Honeypot filled or submitted faster than a human can type: pretend success, store nothing.
  if coalesce(p_hp, '') <> '' or coalesce(p_elapsed_ms, 99999) < 2500 then
    return jsonb_build_object('ok', true, 'status', 'dropped');
  end if;
  if p_token is null or char_length(p_token) not between 16 and 64 then
    return jsonb_build_object('ok', false, 'error', 'Something went wrong. Please refresh and try again.');
  end if;
  select id into a_id from articles where slug = p_slug and status = 'published';
  if a_id is null then return jsonb_build_object('ok', false, 'error', 'Article not found.'); end if;

  bd := btrim(regexp_replace(coalesce(p_body, ''), '[\x00-\x08\x0b\x0c\x0e-\x1f]', '', 'g'));
  nm := btrim(regexp_replace(coalesce(p_name, ''), '[\x00-\x1f]', '', 'g'));
  if nm = '' then nm := 'Anonymous'; end if;
  if char_length(bd) < 2 then return jsonb_build_object('ok', false, 'error', 'Write a little more.'); end if;
  if char_length(bd) > 1000 then return jsonb_build_object('ok', false, 'error', 'Keep it under 1,000 characters.'); end if;
  if char_length(nm) > 40 then return jsonb_build_object('ok', false, 'error', 'Name is too long (40 characters max).'); end if;

  -- Links are not allowed anywhere (spam).
  if (bd || ' ' || nm) ~* '(https?:|www\.|[a-z0-9-]+\.(com|net|org|io|co|lk|ru|xyz|info|biz|link|site|online|shop|top|club)\b|t\.me/|wa\.me/)' then
    return jsonb_build_object('ok', false, 'error', 'Links aren''t allowed in comments.');
  end if;
  -- Mostly-shouting or character-mashing.
  if bd ~ '(.)\1{11,}' then
    return jsonb_build_object('ok', false, 'error', 'That looks like spam. Try rephrasing.');
  end if;

  th := _hash(p_token);
  ih := case when p_ip is null or p_ip = '' then null else _hash(p_ip) end;

  -- Rate limits and duplicate check.
  if exists (select 1 from comments where token_hash = th and lower(body) = lower(bd) and created_at > now() - interval '1 day') then
    return jsonb_build_object('ok', false, 'error', 'You already said that.');
  end if;
  if (select count(*) from comments where token_hash = th and created_at > now() - interval '10 minutes') >= 3
     or (select count(*) from comments where token_hash = th and created_at > now() - interval '1 day') >= 12
     or (ih is not null and (select count(*) from comments where ip_hash = ih and created_at > now() - interval '1 hour') >= 10) then
    return jsonb_build_object('ok', false, 'error', 'Slow down a little. Try again in a few minutes.');
  end if;

  -- Moderation filter: anything flagged waits for the editor instead of going live.
  norm := lower(translate(bd || ' ' || nm, '0134$@', 'oieasa'));
  select term into hit from comment_filter_terms where norm ~ ('\m' || term || '\M') limit 1;
  if hit is not null then status_ := 'pending'; reason := 'filter: ' || hit; end if;
  -- Surge protection: if the whole site gets flooded, hold new comments for review.
  if status_ = 'visible' and (select count(*) from comments where created_at > now() - interval '10 minutes') >= 40 then
    status_ := 'pending'; reason := 'surge';
  end if;

  insert into comments (article_id, display_name, body, status, flag_reason, token_hash, ip_hash)
  values (a_id, nm, bd, status_, reason, th, ih)
  returning id, created_at into new_id, ts;

  return jsonb_build_object('ok', true, 'status', status_::text,
    'comment', jsonb_build_object('id', new_id, 'name', nm, 'body', bd, 'created_at', ts));
end $$;

revoke all on function engagement(text, text), toggle_like(text, text, text),
  post_comment(text, text, text, text, text, text, int) from public;
grant execute on function engagement(text, text), toggle_like(text, text, text),
  post_comment(text, text, text, text, text, text, int) to anon, authenticated;
