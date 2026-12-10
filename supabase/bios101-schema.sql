-- BIOS101 Labs (https://uwpbios202-debug.github.io/101Labs/) student sign-in and practice progress.
-- Supabase project "bios101" under the uwpbios202 account. Same model as BIOS102 (selassiefest):
--   * bios101_students is the class list (loaded from a Canvas CSV; never committed, never readable from a page).
--   * A student asks for a sign-in link (edge function bios101-login-link checks the list and emails it through Resend).
--   * Clicking the link turns that row into the student's session token, kept in the browser (localStorage),
--     so students stay signed in; on a new device they ask for another link. Their progress lives here, not in the browser.
--   * Every session stops working after one cutoff (bios101_settings.sessions_expire_at):
--     30 days after Spring 2027 finals end (Fri May 14, 2027) = Sun June 13, 2027, 11:59 pm Central.
--   * Practice only: attempts are recorded for the student's own progress and the instructor report, never graded.
-- Pages call only the security-definer functions below; no table has a policy for anon or authenticated.
-- Safe to re-run.

begin;

create table if not exists bios101_students (
  email text primary key check (email = lower(trim(email))),
  display_name text not null,
  section text,
  created_at timestamptz not null default now()
);

create table if not exists bios101_instructors (
  email text primary key check (email = lower(trim(email))),
  created_at timestamptz not null default now()
);

create table if not exists bios101_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- One row per emailed link. id is the unguessable token; once clicked (status 'active') it is the session.
create table if not exists bios101_login_links (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  status text not null default 'pending' check (status in ('pending', 'active')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '30 minutes'),
  activated_at timestamptz,
  last_seen_at timestamptz
);
create index if not exists bios101_login_links_email_idx on bios101_login_links (email, created_at desc);

-- One row per checked practice problem.
create table if not exists bios101_attempts (
  id bigint generated always as identity primary key,
  email text not null,
  activity text not null check (activity ~ '^[a-z0-9_-]{1,40}$'),
  level text not null check (char_length(level) <= 40),
  problem jsonb not null default '{}'::jsonb,
  result jsonb not null default '{}'::jsonb,
  correct boolean not null,
  created_at timestamptz not null default now()
);
create index if not exists bios101_attempts_email_idx on bios101_attempts (email, activity, created_at desc);

alter table bios101_students enable row level security;
alter table bios101_instructors enable row level security;
alter table bios101_settings enable row level security;
alter table bios101_login_links enable row level security;
alter table bios101_attempts enable row level security;

-- No direct table access from pages: everything goes through the functions below.
revoke all on bios101_students, bios101_instructors, bios101_settings, bios101_login_links, bios101_attempts from anon, authenticated;
grant all on bios101_students, bios101_instructors, bios101_settings, bios101_login_links, bios101_attempts to service_role;

insert into bios101_settings (key, value)
values ('sessions_expire_at', to_jsonb('2027-06-13T23:59:00-05:00'::text))
on conflict (key) do nothing;

-- true until the cutoff
create or replace function bios101_sessions_alive()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(now() < (select (value #>> '{}')::timestamptz from bios101_settings where key = 'sessions_expire_at'), true);
$$;

-- the email behind a working session, or null
create or replace function bios101_session_email(p_session uuid)
returns text language sql stable security definer set search_path = public as $$
  select l.email
  from bios101_login_links l
  join bios101_students s on s.email = l.email
  where l.id = p_session and l.status = 'active' and bios101_sessions_alive();
$$;

revoke execute on function bios101_sessions_alive() from public, anon, authenticated;
revoke execute on function bios101_session_email(uuid) from public, anon, authenticated;
grant execute on function bios101_sessions_alive(), bios101_session_email(uuid) to service_role;

-- Clicking the emailed link: a pending link works once within 30 minutes; an active one keeps working (same token).
create or replace function bios101_verify_login_link(p_token uuid)
returns table (session_token uuid, email text, display_name text, expires_at timestamptz)
language plpgsql security definer set search_path = public as $$
declare
  v_email text;
begin
  select l.email into v_email
  from bios101_login_links l
  join bios101_students s on s.email = l.email
  where l.id = p_token
    and bios101_sessions_alive()
    and (l.status = 'active' or (l.status = 'pending' and l.expires_at > now()));
  if v_email is null then
    return;
  end if;
  update bios101_login_links
     set status = 'active', activated_at = coalesce(activated_at, now()), last_seen_at = now()
   where id = p_token;
  return query
    select p_token, s.email, s.display_name,
           (select (value #>> '{}')::timestamptz from bios101_settings where key = 'sessions_expire_at')
    from bios101_students s where s.email = v_email;
end;
$$;

-- Who am I (a page checks its stored session with this)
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
      'instructor', exists (select 1 from bios101_instructors i where i.email = s.email),
      'expires_at', (select value #>> '{}' from bios101_settings where key = 'sessions_expire_at'))
    from bios101_students s where s.email = v_email);
end;
$$;

create or replace function bios101_sign_out(p_session uuid)
returns void language sql security definer set search_path = public as $$
  delete from bios101_login_links where id = p_session;
$$;

-- Progress summary per activity and level
create or replace function bios101_progress(p_session uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_email text := bios101_session_email(p_session);
begin
  if v_email is null then
    raise exception 'Your sign-in has ended. Please sign in again.';
  end if;
  return coalesce((
    select jsonb_agg(row_to_json(t) order by t.activity, t.level)
    from (
      select a.activity, a.level,
             count(*) as attempts,
             count(*) filter (where a.correct) as correct,
             max(a.created_at) as last_at,
             (select count(*) from (
                select b.correct, row_number() over (order by b.created_at desc) as rn,
                       sum(case when b.correct then 0 else 1 end) over (order by b.created_at desc) as misses
                from bios101_attempts b
                where b.email = v_email and b.activity = a.activity and b.level = a.level) x
              where x.misses = 0) as streak
      from bios101_attempts a
      where a.email = v_email
      group by a.activity, a.level) t), '[]'::jsonb);
end;
$$;

-- Save one checked problem; returns the updated progress
create or replace function bios101_record_attempt(p_session uuid, p_activity text, p_level text, p_problem jsonb, p_result jsonb, p_correct boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_email text := bios101_session_email(p_session);
begin
  if v_email is null then
    raise exception 'Your sign-in has ended. Please sign in again.';
  end if;
  if pg_column_size(p_problem) > 4000 or pg_column_size(p_result) > 4000 then
    raise exception 'Attempt too large.';
  end if;
  if (select count(*) from bios101_attempts where email = v_email and created_at > now() - interval '1 minute') >= 60 then
    raise exception 'Too many attempts in one minute. Please slow down.';
  end if;
  insert into bios101_attempts (email, activity, level, problem, result, correct)
  values (v_email, p_activity, p_level, coalesce(p_problem, '{}'::jsonb), coalesce(p_result, '{}'::jsonb), coalesce(p_correct, false));
  update bios101_login_links set last_seen_at = now() where id = p_session;
  return bios101_progress(p_session);
end;
$$;

-- Instructor: one row per student per activity/level
create or replace function bios101_class_report(p_session uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_email text := bios101_session_email(p_session);
begin
  if v_email is null or not exists (select 1 from bios101_instructors where email = v_email) then
    raise exception 'Instructor only.';
  end if;
  return coalesce((
    select jsonb_agg(row_to_json(t) order by t.display_name, t.activity, t.level)
    from (
      select s.display_name, s.email, s.section, a.activity, a.level,
             count(a.id) as attempts,
             count(a.id) filter (where a.correct) as correct,
             max(a.created_at) as last_at
      from bios101_students s
      left join bios101_attempts a on a.email = s.email
      group by s.display_name, s.email, s.section, a.activity, a.level) t), '[]'::jsonb);
end;
$$;

-- Keep-alive for the free plan (a scheduled GitHub Action calls this every few days so the project is not paused)
create or replace function bios101_ping()
returns text language sql stable security definer set search_path = public as $$
  select 'ok ' || (select count(*) from bios101_students)::text;
$$;

revoke execute on function bios101_verify_login_link(uuid), bios101_me(uuid), bios101_sign_out(uuid),
  bios101_progress(uuid), bios101_record_attempt(uuid, text, text, jsonb, jsonb, boolean),
  bios101_class_report(uuid), bios101_ping() from public;
grant execute on function bios101_verify_login_link(uuid), bios101_me(uuid), bios101_sign_out(uuid),
  bios101_progress(uuid), bios101_record_attempt(uuid, text, text, jsonb, jsonb, boolean),
  bios101_class_report(uuid), bios101_ping() to anon, authenticated;

-- Mastery meter follows the student across devices
create or replace function bios101_recent(p_session uuid, p_activity text, p_level text, p_limit int default 30)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_email text := bios101_session_email(p_session);
begin
  if v_email is null then
    raise exception 'Your sign-in has ended. Please sign in again.';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
             't', (extract(epoch from r.created_at) * 1000)::bigint,
             'ok', r.correct,
             'conf', r.result ->> 'confidence',
             'err', r.result ->> 'error_type') order by r.created_at)
    from (select created_at, correct, result
          from bios101_attempts
          where email = v_email and activity = p_activity and level = p_level
          order by created_at desc
          limit least(greatest(coalesce(p_limit, 30), 1), 60)) r), '[]'::jsonb);
end;
$$;

revoke execute on function bios101_recent(uuid, text, text, int) from public;
grant execute on function bios101_recent(uuid, text, text, int) to anon, authenticated;


commit;
