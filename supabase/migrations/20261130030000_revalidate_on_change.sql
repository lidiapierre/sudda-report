-- Refresh the live site immediately when articles or images change.
-- Calls the site's /api/revalidate with a shared secret kept in Supabase Vault
-- (vault secret name: revalidate_secret; set it out of band, never commit it).
create extension if not exists pg_net with schema extensions;

create or replace function notify_site_revalidate() returns trigger
language plpgsql security definer set search_path = public, extensions as $$
declare
  secret text;
begin
  select decrypted_secret into secret from vault.decrypted_secrets where name = 'revalidate_secret' limit 1;
  if secret is not null then
    perform net.http_post(
      url := 'https://sudda-report.vercel.app/api/revalidate',
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-revalidate-secret', secret),
      body := '{}'::jsonb
    );
  end if;
  return null;
end;
$$;

revoke all on function notify_site_revalidate() from public, anon, authenticated;

drop trigger if exists articles_revalidate on articles;
create trigger articles_revalidate after insert or update or delete on articles
for each statement execute function notify_site_revalidate();

drop trigger if exists images_revalidate on images;
create trigger images_revalidate after update or delete on images
for each statement execute function notify_site_revalidate();
