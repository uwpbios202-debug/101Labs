-- BIOS101: lab work that follows the student. Run after bios101-schema.sql. Safe to re-run; keeps existing rows.
--   One row per student per saved name (the name a lab page uses in the browser, such as lab1.runSheet).
--   version goes up by 1 on each save. A save says which version it started from (p_base, 0 = nothing saved yet).
--   If the account has moved on since then, nothing is written: the answer is saved=false with the account's copy,
--   and the page asks the student which one to keep.
--   value null = the student cleared that page.
begin;

create table if not exists bios101_work (
  email text not null,
  name text not null check (name ~ '^[A-Za-z0-9_.-]{1,80}$'),
  value text check (octet_length(value) <= 600000),
  version integer not null default 1,
  updated_at timestamptz not null default now(),
  primary key (email, name)
);
alter table bios101_work enable row level security;
revoke all on bios101_work from public, anon, authenticated;
grant all on bios101_work to service_role;

-- All saved work of the signed-in student. With p_names, only those names carry their value (less to download).
create or replace function bios101_work_load(p_session uuid, p_names text[] default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_email text := bios101_session_email(p_session);
begin
  if v_email is null then
    raise exception 'Your sign-in has ended. Please sign in again.';
  end if;
  return coalesce((
    select jsonb_agg(case when p_names is null or w.name = any (p_names)
        then jsonb_build_object('name', w.name, 'version', w.version, 'updated_at', w.updated_at, 'value', w.value)
        else jsonb_build_object('name', w.name, 'version', w.version, 'updated_at', w.updated_at) end order by w.name)
    from bios101_work w where w.email = v_email), '[]'::jsonb);
end;
$$;

create or replace function bios101_work_save(p_session uuid, p_name text, p_value text, p_base integer)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_email text := bios101_session_email(p_session);
  v_row bios101_work;
begin
  if v_email is null then
    raise exception 'Your sign-in has ended. Please sign in again.';
  end if;
  if p_name is null or p_name !~ '^[A-Za-z0-9_.-]{1,80}$' then
    raise exception 'That page name cannot be saved.';
  end if;
  if octet_length(p_value) > 600000 then
    raise exception 'This page has too much work to save to your account.';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('bios101_work:' || v_email, 0));   -- one save at a time per student
  select * into v_row from bios101_work w where w.email = v_email and w.name = p_name;
  if coalesce(v_row.version, 0) is distinct from coalesce(p_base, 0) then
    return jsonb_build_object('saved', false, 'name', p_name, 'version', coalesce(v_row.version, 0),
                              'updated_at', v_row.updated_at, 'value', v_row.value);
  end if;
  if (select count(*) >= 100 or coalesce(sum(octet_length(w.value)), 0) + coalesce(octet_length(p_value), 0) > 6000000
      from bios101_work w where w.email = v_email and w.name <> p_name) then
    raise exception 'Your account is full. Ask your instructor for help.';
  end if;
  insert into bios101_work as w (email, name, value) values (v_email, p_name, p_value)
  on conflict (email, name) do update set value = excluded.value, version = w.version + 1, updated_at = now()
  returning * into v_row;
  return jsonb_build_object('saved', true, 'name', p_name, 'version', v_row.version, 'updated_at', v_row.updated_at);
end;
$$;

-- One student's saved work, for other database functions only (the instructor's "View as student").
create or replace function bios101_work_of(p_email text)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('name', w.name, 'version', w.version, 'updated_at', w.updated_at, 'value', w.value) order by w.name), '[]'::jsonb)
  from bios101_work w where w.email = lower(trim(p_email));
$$;

revoke execute on function bios101_work_load(uuid, text[]), bios101_work_save(uuid, text, text, integer), bios101_work_of(text) from public, anon, authenticated;
grant execute on function bios101_work_load(uuid, text[]), bios101_work_save(uuid, text, text, integer) to anon, authenticated;
grant execute on function bios101_work_of(text) to service_role;

commit;
