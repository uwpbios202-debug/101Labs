-- BIOS101: instructor tools. Run after bios101-schema, -insights, -recent and -access. Safe to re-run; keeps every row.
--   instructors  bios101_class_list, bios101_view_as, bios101_privacy_check
--   owner only   bios101_class_save, bios101_class_remove, bios101_class_import, bios101_set_end_date
-- bios101_student_payload(email) = the ONE function that builds what "View as student" and the privacy check look at.
-- The student's own page uses the same two pieces: bios101_progress_core and bios101_my_errors_core.
-- Nothing is applied if the rebuilt bios101_progress would answer differently from the old one for anyone.
begin;

-- Who looked, whom and when (Part 6 creates it the same way). No policies: nobody reads it through a page.
create table if not exists bios101_view_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  instructor_email text not null,
  student_email text not null,
  kind text not null
);
alter table bios101_view_log enable row level security;
revoke all on bios101_view_log from anon, authenticated;
grant all on bios101_view_log to service_role;

-- ---------- Checks used by every function here ----------
create or replace function bios101_need_instructor(p_session uuid)
returns text language plpgsql stable security definer set search_path = public as $$
begin
  if not coalesce(bios101_session_is_instructor(p_session), false) then raise exception 'Instructor only.'; end if;
  return bios101_session_email(p_session);
end;
$$;

create or replace function bios101_need_owner(p_session uuid)
returns text language plpgsql stable security definer set search_path = public as $$
begin
  if not coalesce(bios101_session_is_owner(p_session), false) then raise exception 'Owner only.'; end if;
  return bios101_session_email(p_session);
end;
$$;

-- ---------- Progress: the same query as before, now by email so an instructor can see the same answer ----------
create or replace function bios101_progress_core(p_email text)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(row_to_json(t) order by t.activity, t.level), '[]'::jsonb)
  from (
    select a.activity, a.level,
           count(*) as attempts,
           count(*) filter (where a.correct) as correct,
           max(a.created_at) as last_at,
           (select count(*) from (
              select sum(case when b.correct then 0 else 1 end) over (order by b.created_at desc) as misses
              from bios101_attempts b
              where b.email = p_email and b.activity = a.activity and b.level = a.level) x
            where x.misses = 0) as streak
    from bios101_attempts a
    where a.email = p_email
    group by a.activity, a.level) t;
$$;

-- The answers of the progress function that is live now, for everyone with a working sign-in.
create temp table _old_progress on commit drop as
select l.id, bios101_progress(l.id) as j
from bios101_login_links l
where l.status = 'active' and bios101_session_email(l.id) is not null;

create or replace function bios101_progress(p_session uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_email text := bios101_session_email(p_session);
begin
  if v_email is null then
    raise exception 'Your sign-in has ended. Please sign in again.';
  end if;
  return bios101_progress_core(v_email);
end;
$$;

do $$
declare bad int;
begin
  select count(*) into bad from _old_progress o where bios101_progress(o.id) is distinct from o.j;
  if bad > 0 then raise exception 'Progress differs from before for % sign-ins; nothing applied.', bad; end if;
end $$;

-- ---------- What one student receives ----------
-- "work" is there only when saved lab work (bios101_work_of, Part 2) has been installed.
create or replace function bios101_student_payload(p_email text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_out jsonb;
  v_work jsonb;
begin
  select jsonb_build_object(
    'me', jsonb_build_object(
      'email', s.email, 'display_name', s.display_name,
      'allowed_pages', to_jsonb(bios101_open_pages(s.email)),
      'expires_at', (select value #>> '{}' from bios101_settings where key = 'sessions_expire_at')),
    'progress', bios101_progress_core(s.email),
    'errors', bios101_my_errors_core(s.email))
  into v_out from bios101_students s where s.email = p_email;
  if v_out is not null and to_regprocedure('public.bios101_work_of(text)') is not null then
    execute 'select bios101_work_of($1)' into v_work using p_email;
    v_out := v_out || jsonb_build_object('work', coalesce(v_work, '[]'::jsonb));
  end if;
  return v_out;
end;
$$;

-- ---------- Instructors ----------
-- After running this file, run bios101-last-seen.sql again: it adds the last time on the site to this function.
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
                 'instructor', i.email is not null, 'owner', coalesce(i.is_owner, false)) order by lower(s.display_name), s.email), '[]'::jsonb)
               from bios101_students s left join bios101_instructors i on i.email = s.email));
end;
$$;

-- View as student: read only, and every look is logged.
create or replace function bios101_view_as(p_session uuid, p_email text)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  v_me text := bios101_need_instructor(p_session);
  v_email text;
begin
  select s.email into v_email from bios101_students s where s.email = lower(trim(p_email));
  if v_email is null then
    raise exception 'That person is not on the class list.';
  end if;
  if exists (select 1 from bios101_instructors i where i.email = v_email) then
    raise exception 'That person is an instructor, not a student.';
  end if;
  insert into bios101_view_log (instructor_email, student_email, kind) values (v_me, v_email, 'view_as');
  return bios101_student_payload(v_email);
end;
$$;

-- How many OTHER people's names and emails are in a text. p_name and p_email are the student's own.
create or replace function bios101_others_in(p_text text, p_email text, p_name text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_hay text := lower(replace(regexp_replace(coalesce(p_text, ''), '\\[nrtbf]', ' ', 'g'), '\', ''));   -- JSON writes a new line as \n and a quote as \"
  v_own text := regexp_replace(lower(trim(p_name)), '([^[:alnum:][:space:]])', '\\\1', 'g');
  v_rest text;      -- the same text without the student's own name
  v_no_mail text;   -- the same text without the student's own email
  v_names int := 0;
  v_emails int := 0;
  r record;
begin
  v_rest := regexp_replace(v_hay, '(^|[^[:alnum:]])' || v_own || '(?![[:alnum:]])', '\1 ', 'g');
  v_no_mail := regexp_replace(v_hay, '(^|[^[:alnum:]._+-])' || regexp_replace(lower(p_email), '([^[:alnum:]])', '\\\1', 'g') || '(?![[:alnum:]-])', '\1 ', 'g');
  for r in select lower(s.email) as mail, lower(trim(s.display_name)) as nm
           from bios101_students s where s.email <> p_email loop
    if position(r.mail in v_no_mail) > 0 then v_emails := v_emails + 1; end if;
    if r.nm <> '' and r.nm <> lower(trim(p_name)) and position(r.nm in v_hay) > 0
       -- "Ada" inside the student's own name "Ada Lee" is not a leak, so look in the text without it
       and (case when position(r.nm in lower(p_name)) > 0 then v_rest else v_hay end)
           ~ ('(^|[^[:alnum:]])' || regexp_replace(r.nm, '([^[:alnum:][:space:]])', '\\\1', 'g') || '($|[^[:alnum:]])') then
      v_names := v_names + 1;
    end if;
  end loop;
  return jsonb_build_object('names', v_names, 'emails', v_emails);
end;
$$;

-- Privacy check. Looks at what each student receives and counts other students' names, emails and work in it.
-- Saved lab work is counted apart: a student may have typed a lab partner's name there.
-- Works in short turns so a big class never times out: the page calls again with "next" until it is null.
create or replace function bios101_privacy_check(p_session uuid, p_after text default '')
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  v_me text := bios101_need_instructor(p_session);
  v_start timestamptz := clock_timestamp();
  v_out jsonb := '[]'::jsonb;
  v_next text;
  v_pay jsonb;
  v_sent jsonb;
  v_work jsonb;
  v_grades jsonb;
  v_rows_ok boolean;
  r record;
begin
  if coalesce(p_after, '') = '' then
    insert into bios101_view_log (instructor_email, student_email, kind) values (v_me, '(all students)', 'privacy_check');
  end if;
  for r in select s.email, s.display_name from bios101_students s
           where s.email > coalesce(p_after, '') and not exists (select 1 from bios101_instructors i where i.email = s.email)
           order by s.email loop
    v_pay := bios101_student_payload(r.email);
    -- My Grades, when Part 6 (bios101-grades.sql) has been installed
    if to_regprocedure('public.bios101_grades_payload(text)') is not null then
      execute 'select bios101_grades_payload($1)' into v_grades using r.email;
    end if;
    -- everything the pages get: the payload, the two free-text fields of bios101_recent, and the grades
    v_sent := bios101_others_in(
      (v_pay - 'work' #- '{me,email}' #- '{me,display_name}')::text || ' ' ||
      coalesce((select string_agg(distinct coalesce(a.result ->> 'confidence', '') || ' ' || coalesce(a.result ->> 'error_type', ''), ' ')
                from bios101_attempts a where a.email = r.email), '') || ' ' || coalesce(v_grades::text, ''), r.email, r.display_name);
    v_work := bios101_others_in((v_pay -> 'work')::text, r.email, r.display_name);
    -- only this student's own checks were counted, and the name and email sent are their own
    v_rows_ok := v_pay #>> '{me,email}' = r.email and v_pay #>> '{me,display_name}' = r.display_name
      and (select coalesce(sum((x ->> 'attempts')::int), 0) from jsonb_array_elements(v_pay -> 'progress') x)
        = (select count(*) from bios101_attempts a where a.email = r.email);
    v_out := v_out || jsonb_build_array(jsonb_build_object(
      'name', r.display_name, 'email', r.email,
      'other_names', v_sent -> 'names', 'other_emails', v_sent -> 'emails', 'own_rows_only', v_rows_ok,
      'typed_names', v_work -> 'names', 'typed_emails', v_work -> 'emails',
      'ok', v_rows_ok and (v_sent ->> 'names')::int = 0 and (v_sent ->> 'emails')::int = 0));
    if clock_timestamp() - v_start > interval '1 second' then
      v_next := r.email;
      exit;
    end if;
  end loop;
  return jsonb_build_object('students', v_out, 'next', v_next);
end;
$$;

-- ---------- Owner only ----------
-- Add a person (p_new) or change one. The email is the sign-in, so it cannot be changed here.
create or replace function bios101_class_save(p_session uuid, p_email text, p_name text, p_section text, p_pages text[], p_new boolean)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  v_email text := lower(trim(p_email));
  v_name text := regexp_replace(trim(coalesce(p_name, '')), '\s+', ' ', 'g');
  v_section text := nullif(trim(coalesce(p_section, '')), '');
  v_pages text[];
begin
  perform bios101_need_owner(p_session);
  if coalesce(v_email, '') !~ '^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$' or char_length(v_email) > 254 then
    raise exception 'Type a full email address, such as ada@example.edu.';
  end if;
  if v_name = '' or char_length(v_name) > 120 then raise exception 'Type a name (120 letters at most).'; end if;
  if char_length(v_section) > 120 then raise exception 'The section is too long (120 letters at most).'; end if;
  select array_agg(x order by o) into v_pages
  from (select trim(p) as x, min(n) as o from unnest(p_pages) with ordinality u(p, n) where trim(p) <> '' group by 1) q;
  if cardinality(v_pages) > 80 then raise exception 'Too many pages (80 at most). Leave it empty for every page.'; end if;
  if exists (select 1 from unnest(v_pages) p where p !~ '^/101Labs/[^?#\\<>"]*$' or p like '%..%' or char_length(p) > 200) then
    raise exception 'Each allowed page must start with /101Labs/.';
  end if;
  if v_pages is not null and exists (select 1 from bios101_instructors i where i.email = v_email) then
    raise exception 'Instructors can open every page. Leave the pages empty.';
  end if;
  if p_new then
    insert into bios101_students (email, display_name, section, allowed_pages) values (v_email, v_name, v_section, v_pages)
    on conflict (email) do nothing;
    if not found then raise exception 'That email is already on the class list. Use Edit instead.'; end if;
  else
    update bios101_students set display_name = v_name, section = v_section, allowed_pages = v_pages where email = v_email;
    if not found then raise exception 'That person is no longer on the class list.'; end if;
  end if;
  return bios101_class_list(p_session);
end;
$$;

-- Removing stops the sign-in now (every device) and keeps the work. Added again later, the work is there.
create or replace function bios101_class_remove(p_session uuid, p_email text)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  v_me text := bios101_need_owner(p_session);
  v_email text := lower(trim(p_email));
begin
  if v_email = v_me or exists (select 1 from bios101_instructors i where i.email = v_email and i.is_owner) then
    raise exception 'The owner cannot be removed.';
  end if;
  delete from bios101_students where email = v_email;
  if not found then raise exception 'That person is no longer on the class list.'; end if;
  delete from bios101_login_links where email = v_email;
  delete from bios101_instructors where email = v_email;   -- so adding them back as a student does not make them an instructor
  return bios101_class_list(p_session);
end;
$$;

-- Canvas CSV, after the preview: [{email, name, section}]. All or nothing. Nobody is removed, allowed pages stay,
-- a blank section keeps the old one, and instructors are left alone.
create or replace function bios101_class_import(p_session uuid, p_rows jsonb)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  v_added int;
  v_changed int;
begin
  perform bios101_need_owner(p_session);
  if jsonb_typeof(p_rows) is distinct from 'array' or jsonb_array_length(p_rows) = 0 then raise exception 'There is nobody to save.'; end if;
  if jsonb_array_length(p_rows) > 1000 then raise exception 'Too many people in one file (1000 at most).'; end if;
  create temp table if not exists _bios101_import (email text, name text, section text) on commit drop;
  truncate _bios101_import;
  insert into _bios101_import
  select lower(trim(x ->> 'email')), regexp_replace(trim(coalesce(x ->> 'name', '')), '\s+', ' ', 'g'), nullif(trim(coalesce(x ->> 'section', '')), '')
  from jsonb_array_elements(p_rows) x;
  if exists (select 1 from _bios101_import r where coalesce(r.email, '') !~ '^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$' or char_length(r.email) > 254
             or r.name = '' or char_length(r.name) > 120 or char_length(r.section) > 120) then
    raise exception 'One row has no full email or no name, or is too long. Nothing was saved.';
  end if;
  if exists (select 1 from _bios101_import r group by r.email having count(*) > 1) then
    raise exception 'The same email is in the file twice. Nothing was saved.';
  end if;
  delete from _bios101_import r using bios101_instructors i where i.email = r.email;
  update bios101_students s set display_name = r.name, section = coalesce(r.section, s.section)
  from _bios101_import r
  where s.email = r.email and (s.display_name, s.section) is distinct from (r.name, coalesce(r.section, s.section));
  get diagnostics v_changed = row_count;
  insert into bios101_students (email, display_name, section) select r.email, r.name, r.section from _bios101_import r on conflict (email) do nothing;
  get diagnostics v_added = row_count;
  return bios101_class_list(p_session) || jsonb_build_object('added', v_added, 'changed', v_changed);
end;
$$;

-- The last day sign-in works: until 11:59 pm Central that day.
create or replace function bios101_set_end_date(p_session uuid, p_date date, p_past_ok boolean default false)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  v_end timestamptz;
  v_text text;
begin
  perform bios101_need_owner(p_session);
  if p_date is null or not isfinite(p_date) then raise exception 'Pick a date. It cannot be blank.'; end if;
  if p_date > (now() at time zone 'America/Chicago')::date + 1100 then raise exception 'That date is more than 3 years away. Check the year.'; end if;
  v_end := (p_date + time '23:59') at time zone 'America/Chicago';
  if v_end <= now() and not coalesce(p_past_ok, false) then
    raise exception 'That date has passed. Saving it signs everyone out, and you too.';
  end if;
  v_text := to_char(v_end at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"');
  insert into bios101_settings (key, value) values ('sessions_expire_at', to_jsonb(v_text))
  on conflict (key) do update set value = excluded.value, updated_at = now();
  return jsonb_build_object('expires_at', v_text);
end;
$$;

-- ---------- Who may call what ----------
revoke execute on function bios101_need_instructor(uuid), bios101_need_owner(uuid), bios101_progress_core(text),
  bios101_student_payload(text), bios101_others_in(text, text, text) from public, anon, authenticated;
grant execute on function bios101_need_instructor(uuid), bios101_need_owner(uuid), bios101_progress_core(text),
  bios101_student_payload(text), bios101_others_in(text, text, text) to service_role;

revoke execute on function bios101_progress(uuid), bios101_class_list(uuid), bios101_view_as(uuid, text), bios101_privacy_check(uuid, text),
  bios101_class_save(uuid, text, text, text, text[], boolean), bios101_class_remove(uuid, text), bios101_class_import(uuid, jsonb),
  bios101_set_end_date(uuid, date, boolean) from public;
grant execute on function bios101_progress(uuid), bios101_class_list(uuid), bios101_view_as(uuid, text), bios101_privacy_check(uuid, text),
  bios101_class_save(uuid, text, text, text, text[], boolean), bios101_class_remove(uuid, text), bios101_class_import(uuid, jsonb),
  bios101_set_end_date(uuid, date, boolean) to anon, authenticated;

commit;
