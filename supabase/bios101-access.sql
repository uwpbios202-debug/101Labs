-- BIOS101: who may do what. Run after bios101-schema.sql and bios101-insights.sql. Safe to re-run.
--   student     a row in bios101_students
--   limited     a student with allowed_pages set: only those pages (empty = the whole site)
--   instructor  also a row in bios101_instructors: sees every section
--   owner       the instructor with is_owner: the only one who changes scores, the class list and the settings
begin;

alter table bios101_students add column if not exists allowed_pages text[];
alter table bios101_instructors add column if not exists is_owner boolean not null default false;

insert into bios101_instructors (email, is_owner) values ('harria01@uwp.edu', true)
on conflict (email) do update set is_owner = true;

-- Checks for other database functions (pages cannot call these two).
create or replace function bios101_session_is_instructor(p_session uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from bios101_instructors i where i.email = bios101_session_email(p_session));
$$;

create or replace function bios101_session_is_owner(p_session uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from bios101_instructors i where i.email = bios101_session_email(p_session) and i.is_owner);
$$;

revoke execute on function bios101_session_is_instructor(uuid), bios101_session_is_owner(uuid) from public, anon, authenticated;
grant execute on function bios101_session_is_instructor(uuid), bios101_session_is_owner(uuid) to service_role;

-- Who am I: the same answer as before, plus owner and allowed_pages (null = every page).
create or replace function bios101_me(p_session uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_email text := bios101_session_email(p_session);
begin
  if v_email is null then
    return null;
  end if;
  update bios101_login_links set last_seen_at = now() where id = p_session;
  return (
    select jsonb_build_object(
      'email', s.email,
      'display_name', s.display_name,
      'instructor', bios101_session_is_instructor(p_session),
      'owner', bios101_session_is_owner(p_session),
      'allowed_pages', case when cardinality(s.allowed_pages) > 0 then to_jsonb(s.allowed_pages) end,
      'expires_at', (select value #>> '{}' from bios101_settings where key = 'sessions_expire_at'))
    from bios101_students s where s.email = v_email);
end;
$$;
revoke execute on function bios101_me(uuid) from public;
grant execute on function bios101_me(uuid) to anon, authenticated;

commit;
