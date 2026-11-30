-- Lidia (2026-11-30): when she gives feedback on a live article, the revised version goes straight live.
-- Her feedback is the approval. An edit to an approved/published article keeps its status when the same
-- transaction records a fresh approving review from an editor and re-stamps approved_at/approved_by.
-- Any other text edit still sends the article back to review. Brand-new drafts are unaffected: their
-- first publish still needs an approving review.
create or replace function articles_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.updated_at := now();

  if tg_op = 'UPDATE'
     and old.status in ('approved', 'published')
     and new.status = old.status
     and (new.headline, coalesce(new.dek, ''), new.body_md)
         is distinct from (old.headline, coalesce(old.dek, ''), old.body_md) then
    if not (
      new.approved_by is not null
      and new.approved_at is not null
      and new.approved_at is distinct from old.approved_at
      and exists (
        select 1 from article_reviews r
        where r.article_id = new.id
          and r.reviewer_id = new.approved_by
          and r.decision = 'approved'
          and r.created_at >= new.approved_at
      )
    ) then
      new.status := 'in_review';
      new.approved_at := null;
      new.approved_by := null;
    end if;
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

  if new.status not in ('approved', 'published', 'archived') then
    new.approved_at := null;
    new.approved_by := null;
  end if;

  return new;
end;
$$;
