-- BIOS101 timed mock exams (student/exam.html, instructor/exams.html). Practice only: never part of a grade.
-- Run after bios101-schema.sql, bios101-insights.sql and bios101-access.sql. Safe to re-run.
--   * Questions and answers are typed in by an instructor and live only in this database. Never commit real ones.
--   * A student gets the questions (never the answers) after pressing Start, and only between the open and close times.
--   * Time left, scoring and the "one try" rule are all decided here. The answers are sent only after the exam is handed in.
--   * Time ends at: start + minutes, or the close time if that is sooner, plus that student's extra minutes.
begin;

-- questions: [{"q":"...", "choices":["..",".."], "a":0, "note":".."}]  or  [{"q":"...", "accept":["..",".."], "note":".."}]
create table if not exists bios101_exams (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 1 and 120),
  opens_at timestamptz not null,
  closes_at timestamptz not null,
  minutes int not null check (minutes between 1 and 600),
  questions jsonb not null,
  updated_at timestamptz not null default now(),
  check (closes_at > opens_at)
);

-- answers: {"0":"2","1":"typed words"} (question number from 0; a choice is saved as its number)
create table if not exists bios101_exam_attempts (
  id bigint generated always as identity primary key,
  exam_id bigint not null references bios101_exams(id),
  email text not null,
  started_at timestamptz not null default now(),
  answers jsonb not null default '{}'::jsonb,
  handed_in_at timestamptz,
  score int,
  total int,
  unique (exam_id, email)
);

-- Extra minutes for one student, on every mock exam.
create table if not exists bios101_exam_extra (
  email text primary key,
  minutes int not null check (minutes between 1 and 600)
);

alter table bios101_exams enable row level security;
alter table bios101_exam_attempts enable row level security;
alter table bios101_exam_extra enable row level security;
revoke all on bios101_exams, bios101_exam_attempts, bios101_exam_extra from anon, authenticated;
grant all on bios101_exams, bios101_exam_attempts, bios101_exam_extra to service_role;

-- ---- Helpers (pages cannot call these) ----

-- Typed answers are compared without capitals, extra spaces or a final period. Both micro signs count as the same.
create or replace function bios101_exam_norm(t text)
returns text language sql immutable set search_path = public as $$
  select rtrim(btrim(regexp_replace(translate(lower(coalesce(t, '')), U&'\03BC,;!?"()', U&'\00B5'), '\s+', ' ', 'g')), ' .');
$$;

create or replace function bios101_exam_deadline(p_exam bigint, p_email text, p_started timestamptz)
returns timestamptz language sql stable security definer set search_path = public as $$
  select least(p_started + e.minutes * interval '1 minute', e.closes_at)
         + coalesce((select x.minutes from bios101_exam_extra x where x.email = p_email), 0) * interval '1 minute'
  from bios101_exams e where e.id = p_exam;
$$;

-- Answers still on their way when time runs out are taken for this long.
create or replace function bios101_exam_grace()
returns interval language sql immutable set search_path = public as $$ select interval '2 minutes'; $$;

create or replace function bios101_exam_grade(p_questions jsonb, p_answers jsonb)
returns jsonb language sql immutable set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'q', x.q ->> 'q',
    'ok', case when x.q ? 'choices' then coalesce(x.given = x.q ->> 'a', false)
               else bios101_exam_norm(x.given) <> '' and exists (
                 select 1 from jsonb_array_elements_text(x.q -> 'accept') t where bios101_exam_norm(t) = bios101_exam_norm(x.given)) end,
    'given', case when x.q ? 'choices' and x.given ~ '^\d$' then x.q -> 'choices' ->> x.given::int else x.given end,
    'answer', case when x.q ? 'choices' then x.q -> 'choices' ->> (x.q ->> 'a')::int else x.q -> 'accept' ->> 0 end,
    'note', x.q ->> 'note') order by x.n), '[]'::jsonb)
  from (select y.q, y.n, nullif(btrim(p_answers ->> (y.n - 1)::text), '') as given
        from jsonb_array_elements(p_questions) with ordinality y(q, n)) x;
$$;

-- Scores one exam from its saved answers. Does nothing when it was already handed in.
create or replace function bios101_exam_finish(p_attempt bigint)
returns void language plpgsql security definer set search_path = public as $$
declare
  t bios101_exam_attempts;
  v_rows jsonb;
begin
  select * into t from bios101_exam_attempts where id = p_attempt for update;
  if t.id is null or t.handed_in_at is not null then
    return;
  end if;
  select bios101_exam_grade(e.questions, t.answers) into v_rows from bios101_exams e where e.id = t.exam_id;
  update bios101_exam_attempts
     set handed_in_at = least(now(), bios101_exam_deadline(t.exam_id, t.email, t.started_at)),
         score = (select count(*) from jsonb_array_elements(v_rows) r where (r ->> 'ok')::boolean),
         total = jsonb_array_length(v_rows)
   where id = t.id;
end;
$$;

-- Time ran out and nobody pressed Hand in: score what was saved. (null = every exam / everyone)
create or replace function bios101_exam_finish_overdue(p_exam bigint, p_email text)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform bios101_exam_finish(a.id)
  from bios101_exam_attempts a
  where a.handed_in_at is null and (p_exam is null or a.exam_id = p_exam) and (p_email is null or a.email = p_email)
    and now() > bios101_exam_deadline(a.exam_id, a.email, a.started_at) + bios101_exam_grace();
end;
$$;

-- What a student may see after handing in.
create or replace function bios101_exam_result(p_attempt bigint)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('done', true, 'title', e.title, 'score', a.score, 'total', a.total,
                            'results', bios101_exam_grade(e.questions, a.answers))
  from bios101_exam_attempts a join bios101_exams e on e.id = a.exam_id
  where a.id = p_attempt and a.handed_in_at is not null;
$$;

-- Answers from a page: only real question numbers, only short text.
create or replace function bios101_exam_check_answers(p_answers jsonb, p_count int)
returns jsonb language plpgsql immutable set search_path = public as $$
declare
  k record;
begin
  if p_answers is null then
    return '{}'::jsonb;
  end if;
  if jsonb_typeof(p_answers) <> 'object' then
    raise exception 'The answers could not be read.';
  end if;
  for k in select key, value from jsonb_each(p_answers) loop
    if k.key !~ '^(0|[1-9]\d{0,2})$' or jsonb_typeof(k.value) <> 'string' then
      raise exception 'The answers could not be read.';
    elsif k.key::int >= p_count then
      raise exception 'The answers could not be read.';
    elsif char_length(k.value #>> '{}') > 200 then
      raise exception 'Keep each answer under 200 letters.';
    end if;
  end loop;
  return p_answers;
end;
$$;

create or replace function bios101_exam_check_questions(p_questions jsonb)
returns void language plpgsql immutable set search_path = public as $$
declare
  r record;
  v_ok boolean;
begin
  if p_questions is null or jsonb_typeof(p_questions) <> 'array' then
    raise exception 'An exam needs 1 to 150 questions.';
  elsif jsonb_array_length(p_questions) not between 1 and 150 then
    raise exception 'An exam needs 1 to 150 questions.';
  elsif char_length(p_questions::text) > 200000 then
    raise exception 'The exam is too long to save.';
  end if;
  for r in select q, n from jsonb_array_elements(p_questions) with ordinality x(q, n) loop
    v_ok := jsonb_typeof(r.q) = 'object' and coalesce(char_length(btrim(r.q ->> 'q')), 0) between 1 and 1000;
    if v_ok and r.q ? 'choices' then
      v_ok := jsonb_typeof(r.q -> 'choices') = 'array' and coalesce(r.q ->> 'a', '') ~ '^\d$';
      if v_ok then
        v_ok := jsonb_array_length(r.q -> 'choices') between 2 and 8 and (r.q ->> 'a')::int < jsonb_array_length(r.q -> 'choices')
                and not exists (select 1 from jsonb_array_elements_text(r.q -> 'choices') c where coalesce(btrim(c), '') = '');
      end if;
    elsif v_ok then
      v_ok := coalesce(jsonb_typeof(r.q -> 'accept'), '') = 'array';
      if v_ok then
        v_ok := jsonb_array_length(r.q -> 'accept') between 1 and 20
                and not exists (select 1 from jsonb_array_elements_text(r.q -> 'accept') c where bios101_exam_norm(c) = '');
      end if;
    end if;
    if not v_ok then
      raise exception 'Question % needs a question, its choices, and one right answer.', r.n;
    end if;
  end loop;
end;
$$;

revoke execute on function bios101_exam_norm(text), bios101_exam_deadline(bigint, text, timestamptz), bios101_exam_grace(),
  bios101_exam_grade(jsonb, jsonb), bios101_exam_finish(bigint), bios101_exam_finish_overdue(bigint, text), bios101_exam_result(bigint),
  bios101_exam_check_answers(jsonb, int), bios101_exam_check_questions(jsonb) from public, anon, authenticated;

-- ---- Students ----

-- Every exam, and where this student is with it: soon, open, going, done or closed.
create or replace function bios101_exam_list(p_session uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_email text := bios101_session_email(p_session);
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

-- Start, or come back to, an exam. The first call starts the clock. After handing in, it returns the result.
create or replace function bios101_exam_open(p_session uuid, p_exam bigint)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_email text := bios101_session_email(p_session);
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

-- Save the answers that changed. Returns the seconds left, so extra time given during the exam shows up.
create or replace function bios101_exam_save(p_session uuid, p_exam bigint, p_answers jsonb)
returns int language plpgsql security definer set search_path = public as $$
declare
  v_email text := bios101_session_email(p_session);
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

-- Hand in and get the score. Safe to send twice: the second time returns the same result.
create or replace function bios101_exam_hand_in(p_session uuid, p_exam bigint, p_answers jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_email text := bios101_session_email(p_session);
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

-- ---- Instructors (any instructor) ----

-- Every exam with its questions and answers. "opens" and "closes" are Central, as the date boxes need them.
create or replace function bios101_exam_admin(p_session uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not bios101_session_is_instructor(p_session) then
    raise exception 'Instructor only.';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', e.id, 'title', e.title, 'minutes', e.minutes, 'questions', e.questions, 'opens_at', e.opens_at, 'closes_at', e.closes_at,
      'opens', to_char(e.opens_at at time zone 'America/Chicago', 'YYYY-MM-DD"T"HH24:MI'),
      'closes', to_char(e.closes_at at time zone 'America/Chicago', 'YYYY-MM-DD"T"HH24:MI'),
      'started', (select count(*) from bios101_exam_attempts a where a.exam_id = e.id)) order by e.opens_at desc, e.id desc)
    from bios101_exams e), '[]'::jsonb);
end;
$$;

-- Add an exam (p_id null) or change one. p_opens and p_closes are Central times like 2027-02-20T09:00.
create or replace function bios101_exam_put(p_session uuid, p_id bigint, p_title text, p_opens text, p_closes text, p_minutes int, p_questions jsonb)
returns bigint language plpgsql security definer set search_path = public as $$
declare
  v_id bigint := p_id;
  v_old jsonb;
  v_open timestamptz;
  v_close timestamptz;
begin
  if not bios101_session_is_instructor(p_session) then
    raise exception 'Instructor only.';
  end if;
  if coalesce(char_length(btrim(p_title)), 0) not between 1 and 120 then
    raise exception 'Give the exam a name (up to 120 letters).';
  end if;
  if coalesce(p_opens, '') !~ '^\d{4}-\d\d-\d\dT\d\d:\d\d$' or coalesce(p_closes, '') !~ '^\d{4}-\d\d-\d\dT\d\d:\d\d$' then
    raise exception 'Pick the day and time it opens and closes.';
  end if;
  v_open := p_opens::timestamp at time zone 'America/Chicago';
  v_close := p_closes::timestamp at time zone 'America/Chicago';
  if v_close <= v_open then
    raise exception 'The closing time must be after the opening time.';
  end if;
  if p_minutes is null or p_minutes not between 1 and 600 then
    raise exception 'Minutes must be from 1 to 600.';
  end if;
  perform bios101_exam_check_questions(p_questions);
  if p_id is null then
    if (select count(*) from bios101_exams) >= 100 then
      raise exception 'There are already 100 mock exams. Delete an old one first.';
    end if;
    insert into bios101_exams (title, opens_at, closes_at, minutes, questions)
    values (btrim(p_title), v_open, v_close, p_minutes, p_questions) returning id into v_id;
  else
    select questions into v_old from bios101_exams where id = p_id for update;
    if v_old is null then
      raise exception 'That mock exam is not here any more.';
    end if;
    if v_old <> p_questions and exists (select 1 from bios101_exam_attempts where exam_id = p_id) then
      raise exception 'Students have started this exam, so its questions cannot change. The name, dates and minutes can.';
    end if;
    update bios101_exams set title = btrim(p_title), opens_at = v_open, closes_at = v_close, minutes = p_minutes, questions = p_questions, updated_at = now()
     where id = p_id;
  end if;
  return v_id;
end;
$$;

create or replace function bios101_exam_delete(p_session uuid, p_id bigint)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not bios101_session_is_instructor(p_session) then
    raise exception 'Instructor only.';
  end if;
  perform 1 from bios101_exams where id = p_id for update;
  if exists (select 1 from bios101_exam_attempts where exam_id = p_id) then
    raise exception 'Students have started this exam, so it cannot be deleted.';
  end if;
  delete from bios101_exams where id = p_id;
end;
$$;

-- One row per student (instructors left out), and how many got each question right.
create or replace function bios101_exam_results(p_session uuid, p_id bigint)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not bios101_session_is_instructor(p_session) then
    raise exception 'Instructor only.';
  end if;
  perform bios101_exam_finish_overdue(p_id, null);
  return jsonb_build_object(
    'students', coalesce((
      select jsonb_agg(jsonb_build_object(
        'email', s.email, 'name', s.display_name, 'section', s.section, 'extra', coalesce(x.minutes, 0),
        'started_at', a.started_at, 'handed_in_at', a.handed_in_at, 'score', a.score, 'total', a.total) order by s.display_name, s.email)
      from bios101_students s
      left join bios101_exam_attempts a on a.email = s.email and a.exam_id = p_id
      left join bios101_exam_extra x on x.email = s.email
      where s.email not in (select i.email from bios101_instructors i)), '[]'::jsonb),
    'questions', coalesce((
      select jsonb_agg(jsonb_build_object('q', z.q, 'right', z.ok, 'of', z.n) order by z.pos)
      from (select r.pos, r.item ->> 'q' as q, count(*) as n, count(*) filter (where (r.item ->> 'ok')::boolean) as ok
            from bios101_exam_attempts a
            join bios101_exams e on e.id = a.exam_id
            cross join lateral jsonb_array_elements(bios101_exam_grade(e.questions, a.answers)) with ordinality r(item, pos)
            where a.exam_id = p_id and a.handed_in_at is not null and a.email not in (select i.email from bios101_instructors i)
            group by 1, 2) z), '[]'::jsonb));
end;
$$;

-- Extra minutes for one student, on every mock exam (0 = none). Works during an exam too.
create or replace function bios101_exam_set_extra(p_session uuid, p_email text, p_minutes int)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not bios101_session_is_instructor(p_session) then
    raise exception 'Instructor only.';
  end if;
  if not exists (select 1 from bios101_students where email = p_email) then
    raise exception 'That student is not on the class list.';
  end if;
  if p_minutes is null or p_minutes not between 0 and 600 then
    raise exception 'Extra minutes must be from 0 to 600.';
  end if;
  if p_minutes = 0 then
    delete from bios101_exam_extra where email = p_email;
  else
    insert into bios101_exam_extra (email, minutes) values (p_email, p_minutes) on conflict (email) do update set minutes = excluded.minutes;
  end if;
end;
$$;

-- Let one student start again: removes their try at this exam.
create or replace function bios101_exam_reset(p_session uuid, p_id bigint, p_email text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not bios101_session_is_instructor(p_session) then
    raise exception 'Instructor only.';
  end if;
  delete from bios101_exam_attempts where exam_id = p_id and email = p_email;
end;
$$;

revoke execute on function bios101_exam_list(uuid), bios101_exam_open(uuid, bigint), bios101_exam_save(uuid, bigint, jsonb), bios101_exam_hand_in(uuid, bigint, jsonb),
  bios101_exam_admin(uuid), bios101_exam_put(uuid, bigint, text, text, text, int, jsonb), bios101_exam_delete(uuid, bigint),
  bios101_exam_results(uuid, bigint), bios101_exam_set_extra(uuid, text, int), bios101_exam_reset(uuid, bigint, text) from public;
grant execute on function bios101_exam_list(uuid), bios101_exam_open(uuid, bigint), bios101_exam_save(uuid, bigint, jsonb), bios101_exam_hand_in(uuid, bigint, jsonb),
  bios101_exam_admin(uuid), bios101_exam_put(uuid, bigint, text, text, text, int, jsonb), bios101_exam_delete(uuid, bigint),
  bios101_exam_results(uuid, bigint), bios101_exam_set_extra(uuid, text, int), bios101_exam_reset(uuid, bigint, text) to anon, authenticated;

commit;
