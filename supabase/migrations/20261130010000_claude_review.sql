-- Review happens in Claude, not in a web admin. Editors no longer need a Supabase auth login:
-- an editor row identifies who approved (Claude records the review on the editor's explicit instruction).
-- The articles_guard trigger still refuses to publish without an approving review from an editor.
alter table editors drop constraint if exists editors_user_id_fkey;
alter table editors alter column user_id set default gen_random_uuid();
