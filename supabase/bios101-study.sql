-- BIOS101 study sessions (student/study.html, instructor/study.html) and the data for the emailed report.
-- Run after bios101-access.sql and bios101-exams.sql (the report reads the mock exam scores). Safe to re-run.
--   * An instructor adds times. Students tap the ones they can make. The instructor confirms or cancels.
--   * A student is never told who else picked a time, or how many did.
--   * The report (edge function bios101-report) goes only to instructors who turned it on for themselves.
begin;

create table if not exists bios101_study_slots (
  id bigint generated always as identity primary key,
  starts_at timestamptz not null,
  minutes int not null check (minutes between 10 and 480),
  place text not null default '' check (char_length(place) <= 120),
  status text not null default 'open' check (status in ('open', 'confirmed', 'canceled'))
);

create table if not exists bios101_study_picks (
  slot_id bigint not null references bios101_study_slots(id),
  email text not null,
  created_at timestamptz not null default now(),
  primary key (slot_id, email)
);

-- Instructors who asked for the emailed report.
create table if not exists bios101_report_recipients (
  email text primary key,
  created_at timestamptz not null default now()
);

alter table bios101_study_slots enable row level security;
alter table bios101_study_picks enable row level security;
alter table bios101_report_recipients enable row level security;
revoke all on bios101_study_slots, bios101_study_picks, bios101_report_recipients from anon, authenticated;
grant all on bios101_study_slots, bios101_study_picks, bios101_report_recipients to service_role;

-- ---- Students ----
-- Times still to come. A canceled time shows only to a student who picked it.
create or replace function bios101_study_list(p_session uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_email text := bios101_session_email(p_session);
begin
  if v_email is null then
    raise exception 'Your sign-in has ended. Please sign in again.';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('id', s.id, 'starts_at', s.starts_at, 'minutes', s.minutes, 'place', s.place, 'status', s.status, 'mine', p.email is not null)
                     order by s.starts_at, s.id)
    from bios101_study_slots s left join bios101_study_picks p on p.slot_id = s.id and p.email = v_email
    where s.starts_at + s.minutes * interval '1 minute' > now() and (s.status <> 'canceled' or p.email is not null)), '[]'::jsonb);
end;
$$;

create or replace function bios101_study_pick(p_session uuid, p_slot bigint, p_on boolean)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_email text := bios101_session_email(p_session);
  s bios101_study_slots;
begin
  if v_email is null then
    raise exception 'Your sign-in has ended. Please sign in again.';
  end if;
  if bios101_session_is_instructor(p_session) then
    raise exception 'Instructors confirm times instead of picking them.';
  end if;
  select * into s from bios101_study_slots where id = p_slot for share;
  if s.id is null then
    raise exception 'That time is not offered any more.';
  end if;
  if not coalesce(p_on, false) then
    delete from bios101_study_picks where slot_id = p_slot and email = v_email;
    return;
  end if;
  if s.status = 'canceled' then
    raise exception 'That time was canceled.';
  elsif s.starts_at <= now() then
    raise exception 'That time has already started.';
  end if;
  insert into bios101_study_picks (slot_id, email) values (p_slot, v_email) on conflict do nothing;
end;
$$;

-- ---- Instructors (any instructor) ----
create or replace function bios101_study_admin(p_session uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not bios101_session_is_instructor(p_session) then
    raise exception 'Instructor only.';
  end if;
  return jsonb_build_object(
    'report', exists (select 1 from bios101_report_recipients where email = bios101_session_email(p_session)),
    'slots', coalesce((
      select jsonb_agg(jsonb_build_object('id', s.id, 'starts_at', s.starts_at, 'minutes', s.minutes, 'place', s.place, 'status', s.status,
        'picked', (select count(*) from bios101_study_picks p where p.slot_id = s.id),
        'names', coalesce((select jsonb_agg(t.display_name order by t.display_name, t.email)
                           from bios101_study_picks p join bios101_students t on t.email = p.email where p.slot_id = s.id), '[]'::jsonb)) order by s.starts_at, s.id)
      from bios101_study_slots s where s.starts_at > now() - interval '1 day'), '[]'::jsonb));
end;
$$;

-- p_starts is a Central time like 2027-02-20T15:00.
create or replace function bios101_study_add(p_session uuid, p_starts text, p_minutes int, p_place text)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_at timestamptz;
begin
  if not bios101_session_is_instructor(p_session) then
    raise exception 'Instructor only.';
  end if;
  if coalesce(p_starts, '') !~ '^\d{4}-\d\d-\d\dT\d\d:\d\d$' then
    raise exception 'Pick a day and a time.';
  end if;
  v_at := p_starts::timestamp at time zone 'America/Chicago';
  if v_at <= now() then
    raise exception 'That time has already passed.';
  elsif p_minutes is null or p_minutes not between 10 and 480 then
    raise exception 'Minutes must be from 10 to 480.';
  elsif char_length(btrim(coalesce(p_place, ''))) > 120 then
    raise exception 'Keep the place under 120 letters.';
  elsif (select count(*) from bios101_study_slots where starts_at > now()) >= 100 then
    raise exception 'There are already 100 times. Remove some first.';
  end if;
  insert into bios101_study_slots (starts_at, minutes, place) values (v_at, p_minutes, btrim(coalesce(p_place, '')));
end;
$$;

-- p_status: open, confirmed, canceled, or remove (only when nobody picked it).
create or replace function bios101_study_set(p_session uuid, p_slot bigint, p_status text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not bios101_session_is_instructor(p_session) then
    raise exception 'Instructor only.';
  end if;
  perform 1 from bios101_study_slots where id = p_slot for update;
  if p_status = 'remove' then
    if exists (select 1 from bios101_study_picks where slot_id = p_slot) then
      raise exception 'Students picked this time. Cancel it instead, so they can see that.';
    end if;
    delete from bios101_study_slots where id = p_slot;
  elsif p_status in ('open', 'confirmed', 'canceled') then
    update bios101_study_slots set status = p_status where id = p_slot;
    if not found then
      raise exception 'That time is not here any more.';
    end if;
  else
    raise exception 'That change is not possible.';
  end if;
end;
$$;

-- ---- The emailed report ----
-- An instructor turns the report on or off for their own address.
create or replace function bios101_report_set(p_session uuid, p_on boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not bios101_session_is_instructor(p_session) then
    raise exception 'Instructor only.';
  end if;
  if p_on then
    insert into bios101_report_recipients (email) values (bios101_session_email(p_session)) on conflict do nothing;
  else
    delete from bios101_report_recipients where email = bios101_session_email(p_session);
  end if;
end;
$$;

-- Everything the report needs. Only the edge function (service role) can call it.
-- Addresses are checked against the instructor list every time, so a removed instructor gets nothing.
create or replace function bios101_report_data()
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  perform bios101_exam_finish_overdue(null, null);
  return (
    with st as (select s.email, s.display_name, s.section from bios101_students s where s.email not in (select i.email from bios101_instructors i))
    select jsonb_build_object(
      'recipients', coalesce((select jsonb_agg(r.email order by r.email) from bios101_report_recipients r join bios101_instructors i on i.email = r.email), '[]'::jsonb),
      'instructors', coalesce((select jsonb_agg(i.email) from bios101_instructors i), '[]'::jsonb),
      'students', coalesce((
        select jsonb_agg(jsonb_build_object('name', st.display_name, 'section', st.section, 'week', w.week, 'week_ok', w.week_ok, 'all', w.n, 'last_at', w.last_at)
                         order by st.display_name, st.email)
        from st cross join lateral (
          select count(*) as n, count(*) filter (where a.created_at > now() - interval '7 days') as week,
                 count(*) filter (where a.correct and a.created_at > now() - interval '7 days') as week_ok, max(a.created_at) as last_at
          from bios101_attempts a where a.email = st.email) w), '[]'::jsonb),
      'exams', coalesce((
        select jsonb_agg(jsonb_build_object('title', e.title, 'closes_at', e.closes_at, 'scores', coalesce((
          select jsonb_agg(jsonb_build_object('name', st.display_name, 'score', a.score, 'total', a.total) order by st.display_name, st.email)
          from bios101_exam_attempts a join st on st.email = a.email where a.exam_id = e.id and a.handed_in_at is not null), '[]'::jsonb)) order by e.opens_at, e.id)
        from bios101_exams e where e.opens_at <= now() and e.closes_at > now() - interval '7 days'), '[]'::jsonb),
      'study', coalesce((
        select jsonb_agg(jsonb_build_object('starts_at', s.starts_at, 'place', s.place, 'status', s.status, 'names', coalesce((
          select jsonb_agg(st.display_name order by st.display_name, st.email)
          from bios101_study_picks p join st on st.email = p.email where p.slot_id = s.id), '[]'::jsonb)) order by s.starts_at, s.id)
        from bios101_study_slots s where s.starts_at > now() and s.status <> 'canceled'), '[]'::jsonb)));
end;
$$;
revoke execute on function bios101_report_data() from public, anon, authenticated;
grant execute on function bios101_report_data() to service_role;

revoke execute on function bios101_study_list(uuid), bios101_study_pick(uuid, bigint, boolean), bios101_study_admin(uuid),
  bios101_study_add(uuid, text, int, text), bios101_study_set(uuid, bigint, text), bios101_report_set(uuid, boolean) from public;
grant execute on function bios101_study_list(uuid), bios101_study_pick(uuid, bigint, boolean), bios101_study_admin(uuid),
  bios101_study_add(uuid, text, int, text), bios101_study_set(uuid, bigint, text), bios101_report_set(uuid, boolean) to anon, authenticated;

commit;
