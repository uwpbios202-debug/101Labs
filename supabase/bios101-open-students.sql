-- BIOS101: mock exams, study sign-ups and live slides for students who do not sign in.
-- Run after bios101-exams.sql, bios101-study.sql and bios101-live.sql. Safe to re-run.
-- Re-run this file if one of those three is ever run again (it replaces five of their functions).
--   * A student who does not sign in is a random number kept on their device. No email, no account.
--   * Study sign-up takes a first name, shown to instructors only.
--   * Mock exams are practice: a new device or cleared browser can take one again.
begin;

-- the signed-in email, or 'guest:<device>' for a device that was never a sign-in (an ended sign-in stays refused)
create or replace function bios101_exam_who(p_session uuid)
returns text language sql stable security definer set search_path = public as $$
  select coalesce(bios101_session_email(p_session),
    case when p_session is not null and not exists (select 1 from bios101_login_links l where l.id = p_session) then 'guest:' || p_session::text end);
$$;
revoke execute on function bios101_exam_who(uuid) from public, anon, authenticated;

-- at most 2000 new guest starts a day
create or replace function bios101_exam_guest_cap()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.email like 'guest:%' and (select count(*) from bios101_exam_attempts where email like 'guest:%' and started_at > now() - interval '1 day') >= 2000 then
    raise exception 'Too many starts today. Try again tomorrow.';
  end if;
  return new;
end;
$$;
revoke execute on function bios101_exam_guest_cap() from public, anon, authenticated;
drop trigger if exists bios101_exam_guest_cap on bios101_exam_attempts;
create trigger bios101_exam_guest_cap before insert on bios101_exam_attempts for each row execute function bios101_exam_guest_cap();

-- ---- Mock exams: the four student functions, now also for a guest device ----
create or replace function bios101_exam_list(p_session uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_email text := bios101_exam_who(p_session);
begin
  if v_email is null then
    raise exception 'Your sign-in has ended. Please sign in again.';
  end if;
  perform bios101_exam_finish_overdue(null, v_email);
  return jsonb_build_object(
    'now', now(),
    'extra', coalesce((select x.minutes from bios101_exam_extra x where x.email = v_email), 0),
    'exams', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', e.id, 'title', e.title, 'opens_at', e.opens_at, 'closes_at', e.closes_at, 'minutes', e.minutes,
        'count', jsonb_array_length(e.questions), 'score', a.score, 'total', a.total,
        'status', case when a.handed_in_at is not null then 'done' when a.id is not null then 'going'
                       when now() < e.opens_at then 'soon' when now() < e.closes_at then 'open' else 'closed' end) order by e.opens_at, e.id)
      from bios101_exams e left join bios101_exam_attempts a on a.exam_id = e.id and a.email = v_email), '[]'::jsonb));
end;
$$;

create or replace function bios101_exam_open(p_session uuid, p_exam bigint)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_email text := bios101_exam_who(p_session);
  e bios101_exams;
  a bios101_exam_attempts;
begin
  if v_email is null then
    raise exception 'Your sign-in has ended. Please sign in again.';
  end if;
  select * into e from bios101_exams where id = p_exam;
  if e.id is null then
    raise exception 'That mock exam is not here any more.';
  end if;
  perform bios101_exam_finish_overdue(p_exam, v_email);
  select * into a from bios101_exam_attempts where exam_id = p_exam and email = v_email;
  if a.id is null then
    if now() < e.opens_at then
      raise exception 'This mock exam is not open yet.';
    elsif now() >= e.closes_at then
      raise exception 'This mock exam is closed.';
    end if;
    insert into bios101_exam_attempts (exam_id, email) values (p_exam, v_email) on conflict (exam_id, email) do nothing;
    select * into a from bios101_exam_attempts where exam_id = p_exam and email = v_email;
    -- An instructor may have changed the questions while this start was waiting its turn.
    select * into e from bios101_exams where id = p_exam;
  end if;
  if a.handed_in_at is not null then
    return bios101_exam_result(a.id);
  end if;
  return jsonb_build_object(
    'done', false, 'title', e.title, 'answers', a.answers,
    'seconds_left', greatest(0, floor(extract(epoch from bios101_exam_deadline(p_exam, v_email, a.started_at) - now())))::int,
    'questions', (select jsonb_agg(case when q ? 'choices' then jsonb_build_object('q', q ->> 'q', 'choices', q -> 'choices')
                                        else jsonb_build_object('q', q ->> 'q') end order by n)
                  from jsonb_array_elements(e.questions) with ordinality x(q, n)));
end;
$$;

create or replace function bios101_exam_save(p_session uuid, p_exam bigint, p_answers jsonb)
returns int language plpgsql security definer set search_path = public as $$
declare
  v_email text := bios101_exam_who(p_session);
  a bios101_exam_attempts;
  v_end timestamptz;
begin
  if v_email is null then
    raise exception 'Your sign-in has ended. Please sign in again.';
  end if;
  select * into a from bios101_exam_attempts where exam_id = p_exam and email = v_email for update;
  if a.id is null then
    raise exception 'Press Start first.';
  elsif a.handed_in_at is not null then
    raise exception 'This exam is already handed in.';
  end if;
  v_end := bios101_exam_deadline(p_exam, v_email, a.started_at);
  if now() > v_end + bios101_exam_grace() then
    raise exception 'Time is up.';
  end if;
  update bios101_exam_attempts
     set answers = answers || bios101_exam_check_answers(p_answers, (select jsonb_array_length(questions) from bios101_exams where id = p_exam))
   where id = a.id;
  return greatest(0, floor(extract(epoch from v_end - now())))::int;
end;
$$;

create or replace function bios101_exam_hand_in(p_session uuid, p_exam bigint, p_answers jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_email text := bios101_exam_who(p_session);
  a bios101_exam_attempts;
begin
  if v_email is null then
    raise exception 'Your sign-in has ended. Please sign in again.';
  end if;
  select * into a from bios101_exam_attempts where exam_id = p_exam and email = v_email for update;
  if a.id is null then
    raise exception 'Press Start first.';
  end if;
  if a.handed_in_at is null and now() <= bios101_exam_deadline(p_exam, v_email, a.started_at) + bios101_exam_grace() then
    update bios101_exam_attempts
       set answers = answers || bios101_exam_check_answers(p_answers, (select jsonb_array_length(questions) from bios101_exams where id = p_exam))
     where id = a.id;
  end if;
  perform bios101_exam_finish(a.id);
  return bios101_exam_result(a.id);
end;
$$;

-- ---- Study times ----
create table if not exists bios101_study_guests (
  slot_id bigint not null references bios101_study_slots(id) on delete cascade,
  device uuid not null,
  name text not null check (char_length(name) between 1 and 40),
  created_at timestamptz not null default now(),
  primary key (slot_id, device)
);
alter table bios101_study_guests enable row level security;
revoke all on bios101_study_guests from anon, authenticated;
grant all on bios101_study_guests to service_role;

create or replace function bios101_study_list_open(p_device uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'starts_at', s.starts_at, 'minutes', s.minutes, 'place', s.place, 'status', s.status, 'mine', g.device is not null)
                   order by s.starts_at, s.id), '[]'::jsonb)
  from bios101_study_slots s left join bios101_study_guests g on g.slot_id = s.id and g.device = p_device
  where s.starts_at + s.minutes * interval '1 minute' > now() and (s.status <> 'canceled' or g.device is not null);
$$;

create or replace function bios101_study_pick_open(p_device uuid, p_slot bigint, p_on boolean, p_name text)
returns void language plpgsql security definer set search_path = public as $$
declare
  s bios101_study_slots;
  v_name text := btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'));
begin
  if p_device is null then
    raise exception 'Not saved. Reload the page and try again.';
  end if;
  select * into s from bios101_study_slots where id = p_slot for update;
  if s.id is null then
    raise exception 'That time is not offered any more.';
  end if;
  if not coalesce(p_on, false) then
    delete from bios101_study_guests where slot_id = p_slot and device = p_device;
    return;
  end if;
  if s.status = 'canceled' then
    raise exception 'That time was canceled.';
  elsif s.starts_at <= now() then
    raise exception 'That time has already started.';
  elsif char_length(v_name) not between 1 and 40 then
    raise exception 'Type your first name (up to 40 letters).';
  elsif (select count(*) from bios101_study_guests where slot_id = p_slot) >= 40 then
    raise exception 'That time is full. Ask your instructor.';
  end if;
  insert into bios101_study_guests (slot_id, device, name) values (p_slot, p_device, v_name)
  on conflict (slot_id, device) do update set name = excluded.name;
end;
$$;

-- ---- Instructors see guest sign-ups by name ----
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
        'picked', (select count(*) from bios101_study_picks p where p.slot_id = s.id) + (select count(*) from bios101_study_guests g where g.slot_id = s.id),
        'names', coalesce((select jsonb_agg(t.display_name order by t.display_name, t.email)
                           from bios101_study_picks p join bios101_students t on t.email = p.email where p.slot_id = s.id), '[]'::jsonb)
          || coalesce((select jsonb_agg(g.name || ' (not signed in)' order by g.name) from bios101_study_guests g where g.slot_id = s.id), '[]'::jsonb)) order by s.starts_at, s.id)
      from bios101_study_slots s where s.starts_at > now() - interval '1 day'), '[]'::jsonb));
end;
$$;

-- ---- Live slides (only while an instructor is showing them) ----
create or replace function bios101_live_get_open()
returns jsonb language sql stable security definer set search_path = public as $$
  select case when bios101_live_on() then
    (select jsonb_build_object('on', true, 'slide', s.slide, 'v', d.id || '-' || extract(epoch from d.updated_at))
     from bios101_live_state s join bios101_live_decks d on d.id = s.deck_id where s.id = 1)
    else jsonb_build_object('on', false) end;
$$;

create or replace function bios101_live_deck_open()
returns jsonb language sql stable security definer set search_path = public as $$
  select case when bios101_live_on() then
    (select jsonb_build_object('title', d.title, 'slides', d.slides, 'v', d.id || '-' || extract(epoch from d.updated_at))
     from bios101_live_state s join bios101_live_decks d on d.id = s.deck_id where s.id = 1) end;
$$;

grant execute on function bios101_study_list_open(uuid), bios101_study_pick_open(uuid, bigint, boolean, text),
  bios101_live_get_open(), bios101_live_deck_open() to anon, authenticated;

commit;
