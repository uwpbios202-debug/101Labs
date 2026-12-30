-- BIOS101: the Class list page shows when each student was last on the site.
-- Run after bios101-instructor.sql. Safe to re-run; keeps every row. Instructors only, as before.
--   last_seen   last time on the site while signed in (null = never)
--   link_asked  asked for a sign-in link after that, and has not used it (null = no)
-- Signing out deletes the sign-in row, so its last time is kept on the student first.
begin;

alter table bios101_students add column if not exists last_seen_at timestamptz;

create or replace function bios101_keep_last_seen()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if old.status = 'active' then
    update bios101_students set last_seen_at = greatest(last_seen_at, old.last_seen_at, old.activated_at) where email = old.email;
  end if;
  return old;
end;
$$;
revoke execute on function bios101_keep_last_seen() from public, anon, authenticated;
drop trigger if exists bios101_keep_last_seen on bios101_login_links;
create trigger bios101_keep_last_seen before delete on bios101_login_links for each row execute function bios101_keep_last_seen();

-- The same function as in bios101-instructor.sql, with last_seen and link_asked added.
create or replace function bios101_class_list(p_session uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  perform bios101_need_instructor(p_session);
  return jsonb_build_object(
    'owner', bios101_session_is_owner(p_session),
    'expires_at', (select value #>> '{}' from bios101_settings where key = 'sessions_expire_at'),
    'people', (select coalesce(jsonb_agg(jsonb_build_object(
                 'email', s.email, 'name', s.display_name, 'section', s.section,
                 'allowed_pages', case when cardinality(s.allowed_pages) > 0 then to_jsonb(s.allowed_pages) end,
                 'last_seen', t.seen, 'link_asked', case when t.asked > coalesce(t.seen, '-infinity') then t.asked end,
                 'instructor', i.email is not null, 'owner', coalesce(i.is_owner, false)) order by lower(s.display_name), s.email), '[]'::jsonb)
               from bios101_students s left join bios101_instructors i on i.email = s.email
               cross join lateral (select
                 greatest(s.last_seen_at,
                   (select max(greatest(l.last_seen_at, l.activated_at)) from bios101_login_links l where l.email = s.email and l.status = 'active'),
                   (select max(a.created_at) from bios101_attempts a where a.email = s.email)) as seen,
                 (select max(l.created_at) from bios101_login_links l where l.email = s.email and l.status = 'pending') as asked) t));
end;
$$;
revoke execute on function bios101_class_list(uuid) from public;
grant execute on function bios101_class_list(uuid) to anon, authenticated;

commit;
-- check: select count(*) from pg_trigger where tgname = 'bios101_keep_last_seen';   -- 1
