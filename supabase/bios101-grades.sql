-- BIOS101: gradebook and My Grades. Run after bios101-schema.sql and bios101-access.sql. Safe to re-run; keeps every row.
--   student      bios101_grades_mine       session -> email -> that one row
--   instructors  bios101_grades_load, bios101_grades_view_as (logged), bios101_grades_history
--   who may change grades  bios101_grades_save, _items_set, _letters_set, _setting_set
--                          (one check for all four: bios101_grades_can_edit)
-- Points and letters come from the lab manual (Spring 2025 grade record); Stephen confirmed them for Spring 2027 on 12/18/2026.
--   380 points, the lowest quiz is dropped, so 370. Extra credit adds to the points earned, never to the points possible.
-- Blank = not graded yet: not counted. Excused: taken out of the total. Zero is a typed 0 and counts.
-- All totals are worked out in one place: bios101_grades_totals.
begin;

-- ---------- Tables ----------
-- points = 0 means the item is not used this term; the pages leave it out.
create table if not exists bios101_grade_items (
  key text primary key check (key ~ '^[a-z0-9_]{1,30}$'),
  label text not null unique check (char_length(label) between 1 and 60),
  points numeric(6,2) not null check (points >= 0 and points <= 1000),
  kind text not null check (kind in ('work', 'quiz', 'exam', 'extra')),
  half int not null check (half in (1, 2, 3)),          -- 3 = extra credit
  pos int not null
);

create table if not exists bios101_grade_letters (
  letter text primary key check (letter ~ '^[A-Z][+-]?$'),
  min_pct numeric(5,2) not null unique check (min_pct >= 0 and min_pct <= 100)
);

-- No link to the class list on purpose: a student who is removed and added back still has their scores.
create table if not exists bios101_grade_scores (
  email text not null check (email = lower(trim(email))),
  item text not null references bios101_grade_items(key),
  score numeric(6,2) check (score >= 0),
  excused boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by text not null,
  primary key (email, item),
  check (not (excused and score is not null))
);

-- Every change: who, when, old and new. student_email is null when the points, letters or a setting changed.
create table if not exists bios101_grade_changes (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  changed_by text not null,
  student_email text,
  what text not null,
  old jsonb,
  new jsonb
);
create index if not exists bios101_grade_changes_student_idx on bios101_grade_changes (student_email, id desc);

-- Who looked, whom and when (Part 4 creates it the same way)
create table if not exists bios101_view_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  instructor_email text not null,
  student_email text not null,
  kind text not null
);

alter table bios101_grade_items enable row level security;
alter table bios101_grade_letters enable row level security;
alter table bios101_grade_scores enable row level security;
alter table bios101_grade_changes enable row level security;
alter table bios101_view_log enable row level security;
revoke all on bios101_grade_items, bios101_grade_letters, bios101_grade_scores, bios101_grade_changes, bios101_view_log from public, anon, authenticated;
grant all on bios101_grade_items, bios101_grade_letters, bios101_grade_scores, bios101_grade_changes, bios101_view_log to service_role;

-- ---------- Starting values: only into an empty table, so an edit is never undone ----------
insert into bios101_grade_items (key, label, points, kind, half, pos)
select v.* from (values
  ('prelab1',  'Pre-Lab 1', 5, 'work', 1, 1),
  ('ex1',      'Exercise 1', 2, 'work', 1, 2),
  ('ex2',      'Exercise 2', 2, 'work', 1, 3),
  ('quiz1',    'Quiz 1', 10, 'quiz', 1, 4),
  ('ex3',      'Exercise 3', 2, 'work', 1, 5),
  ('quiz2',    'Quiz 2', 10, 'quiz', 1, 6),
  ('ex4',      'Exercise 4', 2, 'work', 1, 7),
  ('quiz3',    'Quiz 3', 10, 'quiz', 1, 8),
  ('ex5',      'Exercise 5', 2, 'work', 1, 9),
  ('quiz4',    'Quiz 4', 10, 'quiz', 1, 10),
  ('concept1', 'Concept Question 1', 5, 'work', 1, 11),
  ('exam1',    'Exam 1', 125, 'exam', 1, 12),
  ('ex6',      'Exercise 6', 2, 'work', 2, 13),
  ('ex7',      'Exercise 7', 2, 'work', 2, 14),
  ('quiz5',    'Quiz 5', 10, 'quiz', 2, 15),
  ('prelab8',  'Pre-Lab 8', 5, 'work', 2, 16),
  ('ex8',      'Exercise 8', 2, 'work', 2, 17),
  ('quiz6',    'Quiz 6', 10, 'quiz', 2, 18),
  ('mitosis',  'Lab 8 Online Mitosis', 5, 'work', 2, 19),
  ('ex9',      'Exercise 9', 2, 'work', 2, 20),
  ('quiz7',    'Quiz 7', 10, 'quiz', 2, 21),
  ('meiosis',  'Lab 9 Online Meiosis', 5, 'work', 2, 22),
  ('ex10',     'Exercise 10', 2, 'work', 2, 23),
  ('quiz8',    'Quiz 8', 10, 'quiz', 2, 24),
  ('concept2', 'Concept Question 2', 5, 'work', 2, 25),
  ('exam2',    'Exam 2', 125, 'exam', 2, 26),
  ('ec_notation', 'Scientific notation problems', 2, 'extra', 3, 27),
  ('ec_cells',    'Pre-lab 2 Cell Chart', 2, 'extra', 3, 28),
  ('ec_lipids',   'Pre-lab 5 definitions', 2, 'extra', 3, 29),
  ('ec_membrane', 'Ex. 5 membrane drawing', 2, 'extra', 3, 30),
  ('ec_dna',      'Ex. 7 DNA drawing', 2, 'extra', 3, 31),
  ('ec_genetics', 'Pre-lab 10 definitions', 2, 'extra', 3, 32),
  ('ec_manual',   'Lab manual completion', 7, 'extra', 3, 33)
) as v(key, label, points, kind, half, pos)
where not exists (select 1 from bios101_grade_items);

insert into bios101_grade_letters (letter, min_pct)
select v.* from (values ('A', 92), ('A-', 90), ('B+', 88), ('B', 82), ('B-', 80), ('C+', 78), ('C', 72),
                        ('C-', 70), ('D+', 68), ('D', 62), ('D-', 60), ('F', 0)) as v(letter, min_pct)
where not exists (select 1 from bios101_grade_letters);

-- Lab is 50% of the course grade. The other two settings, grades_late_until and grades_final_at, are absent until set.
insert into bios101_settings (key, value) values ('grades_lab_share', '50'::jsonb) on conflict (key) do nothing;

-- ---------- Checks ----------
-- WHO MAY CHANGE SCORES, POINTS AND LETTERS. To let every instructor do it, change this one line to
--   select coalesce(bios101_session_is_instructor(p_session), false);
create or replace function bios101_grades_can_edit(p_session uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(bios101_session_is_owner(p_session), false);
$$;

create or replace function bios101_grades_need_edit(p_session uuid)
returns text language plpgsql stable security definer set search_path = public as $$
begin
  if not bios101_grades_can_edit(p_session) then raise exception 'Owner only.'; end if;
  return bios101_session_email(p_session);
end;
$$;

create or replace function bios101_grades_need_instructor(p_session uuid)
returns text language plpgsql stable security definer set search_path = public as $$
begin
  if not coalesce(bios101_session_is_instructor(p_session), false) then raise exception 'Instructor only.'; end if;
  return bios101_session_email(p_session);
end;
$$;

-- ---------- Arithmetic ----------
-- Letter for p_num of p_den points. Multiplies instead of dividing, so a score right at a cutoff is exact.
create or replace function bios101_grades_letter(p_num numeric, p_den numeric)
returns text language sql stable security definer set search_path = public as $$
  select letter from bios101_grade_letters where p_den > 0 and p_num * 100 >= min_pct * p_den order by min_pct desc limit 1;
$$;

-- The percent to show beside that letter: 1 decimal, or more when rounding would cross a cutoff (91.96 is an A-, not 92.0).
create or replace function bios101_grades_shown(p_num numeric, p_den numeric)
returns text language plpgsql stable security definer set search_path = public as $$
declare
  v_letter text := bios101_grades_letter(p_num, p_den);
  v numeric;
begin
  if coalesce(p_den, 0) <= 0 then return null; end if;
  for k in 1..4 loop
    v := round(p_num * 100 / p_den, k);
    if bios101_grades_letter(v, 100) = v_letter then return v::text; end if;
  end loop;
  return trunc(p_num * 100 / p_den, 4)::text;
end;
$$;

-- One student's totals.
--   Lowest quiz: dropped once 2 or more quizzes have a score (Canvas also keeps the only one). A tie drops the earlier quiz.
--   earned    points earned, without the dropped quiz and without extra credit
--   graded    points possible on that same work
--   course    points possible in the whole course for this student (370 when nothing is excused)
create or replace function bios101_grades_totals(p_email text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  t record;
  d record;
  v_earned numeric;
  v_graded numeric;
  v_course numeric;
  v_dropped text;
begin
  select coalesce(sum(s.score) filter (where i.kind <> 'extra'), 0) as earned,
         coalesce(sum(s.score) filter (where i.kind = 'extra'), 0) as extra,
         coalesce(sum(i.points) filter (where i.kind <> 'extra' and s.score is not null), 0) as graded,
         coalesce(sum(i.points) filter (where i.kind <> 'extra' and not coalesce(s.excused, false)), 0) as course,
         count(*) filter (where i.kind <> 'extra' and s.score is null and not coalesce(s.excused, false)) as blanks,
         count(*) filter (where i.kind <> 'extra' and coalesce(s.excused, false)) as excused,
         count(*) filter (where i.kind = 'quiz' and s.score is not null) as quiz_scores,
         count(*) filter (where i.kind = 'quiz' and not coalesce(s.excused, false)) as quizzes,
         coalesce(max(i.points) filter (where i.kind = 'quiz'), 0) as quiz_points
    into t
    from bios101_grade_items i
    left join bios101_grade_scores s on s.item = i.key and s.email = p_email
   where i.points > 0;
  v_earned := t.earned; v_graded := t.graded; v_course := t.course;
  if t.quizzes >= 2 then v_course := v_course - t.quiz_points; end if;
  if t.quiz_scores >= 2 then
    select i.key, i.points, s.score into d
      from bios101_grade_items i join bios101_grade_scores s on s.item = i.key and s.email = p_email
     where i.kind = 'quiz' and i.points > 0 and s.score is not null
     order by s.score, i.pos limit 1;
    v_earned := v_earned - d.score; v_graded := v_graded - d.points; v_dropped := d.key;
  end if;
  return jsonb_build_object(
    'earned', v_earned, 'extra', t.extra, 'graded', v_graded, 'course', v_course,
    'blanks', t.blanks, 'excused', t.excused, 'quizzes_left', t.quizzes - t.quiz_scores,
    'dropped', v_dropped,
    'percent', bios101_grades_shown(v_earned + t.extra, v_graded),
    'exact', case when v_graded > 0 then round((v_earned + t.extra) * 100 / v_graded, 4) end,
    'letter', bios101_grades_letter(v_earned + t.extra, v_graded));
end;
$$;

-- Items, letters and settings: the same for everybody
create or replace function bios101_grades_setup()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'items', (select jsonb_agg(jsonb_build_object('key', key, 'label', label, 'points', points, 'kind', kind, 'half', half) order by pos) from bios101_grade_items),
    'letters', (select jsonb_agg(jsonb_build_object('letter', letter, 'min', min_pct) order by min_pct desc) from bios101_grade_letters),
    'lab_share', (select value from bios101_settings where key = 'grades_lab_share'),
    'late_until', (select value from bios101_settings where key = 'grades_late_until'),
    'final_at', (select value from bios101_settings where key = 'grades_final_at'));
$$;

create or replace function bios101_grades_scores_of(p_email text)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_object_agg(item, jsonb_build_object('score', score, 'excused', excused)), '{}'::jsonb)
  from bios101_grade_scores where email = p_email and (score is not null or excused);
$$;

-- ---------- What one student receives: the ONE function behind My Grades and View as student ----------
create or replace function bios101_grades_payload(p_email text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_name text;
begin
  select s.display_name into v_name from bios101_students s
   where s.email = p_email and not exists (select 1 from bios101_instructors i where i.email = s.email);
  if not found then return jsonb_build_object('found', false); end if;
  return bios101_grades_setup() || jsonb_build_object(
    'found', true, 'name', v_name,
    'scores', bios101_grades_scores_of(p_email),
    'totals', bios101_grades_totals(p_email));
end;
$$;

create or replace function bios101_grades_mine(p_session uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_email text := bios101_session_email(p_session);
begin
  if v_email is null then raise exception 'Your sign-in has ended. Please sign in again.'; end if;
  return bios101_grades_payload(v_email);
end;
$$;

-- ---------- Instructors ----------
create or replace function bios101_grades_view_as(p_session uuid, p_student text)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  v_me text := bios101_grades_need_instructor(p_session);
  v_out jsonb;
  v_email text := lower(trim(p_student));
begin
  v_out := bios101_grades_payload(v_email);
  if not (v_out ->> 'found')::boolean then raise exception 'That person is not a student on the class list.'; end if;
  insert into bios101_view_log (instructor_email, student_email, kind) values (v_me, v_email, 'grades_view_as');
  return v_out;
end;
$$;

create or replace function bios101_grades_load(p_session uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  perform bios101_grades_need_instructor(p_session);
  return bios101_grades_setup() || jsonb_build_object(
    'can_edit', bios101_grades_can_edit(p_session),
    'late_local', (select to_char((value #>> '{}')::timestamptz at time zone 'America/Chicago', 'YYYY-MM-DD"T"HH24:MI') from bios101_settings where key = 'grades_late_until'),
    'students', coalesce((
      select jsonb_agg(jsonb_build_object('email', s.email, 'name', s.display_name, 'section', s.section,
               'scores', bios101_grades_scores_of(s.email), 'totals', bios101_grades_totals(s.email)) order by lower(s.display_name), s.email)
      from bios101_students s where not exists (select 1 from bios101_instructors i where i.email = s.email)), '[]'::jsonb));
end;
$$;

-- The last 200 changes, for one student or (null) for everything
create or replace function bios101_grades_history(p_session uuid, p_student text default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  perform bios101_grades_need_instructor(p_session);
  return coalesce((
    select jsonb_agg(jsonb_build_object('at', c.at, 'by', c.changed_by, 'student', coalesce(s.display_name, c.student_email),
             'what', coalesce(i.label, c.what), 'old', c.old, 'new', c.new) order by c.id desc)
    from (select * from bios101_grade_changes
          where p_student is null or student_email = lower(trim(p_student)) order by id desc limit 200) c
    left join bios101_students s on s.email = c.student_email
    left join bios101_grade_items i on i.key = c.what), '[]'::jsonb);
end;
$$;

-- ---------- Changing grades ----------
-- p_changes = [{email, item, score, excused, old_score, old_excused}]. All of them are saved, or none.
-- old_* is what the page showed: if the score is different now, nothing is saved, so a newer score is never overwritten unseen.
create or replace function bios101_grades_save(p_session uuid, p_changes jsonb)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  v_me text := bios101_grades_need_edit(p_session);
  x jsonb;
  v_email text;
  v_who text;
  v_item bios101_grade_items;
  v_score numeric;
  v_old_score numeric;
  v_ex boolean;
  v_cur_score numeric;
  v_cur_ex boolean;
  v_saved int := 0;
begin
  if jsonb_typeof(p_changes) is distinct from 'array' or jsonb_array_length(p_changes) = 0 then raise exception 'There is nothing to save.'; end if;
  if jsonb_array_length(p_changes) > 5000 then raise exception 'Too many scores at once (5000 at most).'; end if;
  perform pg_advisory_xact_lock(hashtext('bios101_grades'));   -- one save at a time
  for x in select * from jsonb_array_elements(p_changes) loop
    v_email := lower(trim(x ->> 'email'));
    select s.display_name into v_who from bios101_students s
     where s.email = v_email and not exists (select 1 from bios101_instructors i where i.email = s.email);
    if not found then raise exception 'One person is not a student on the class list. Nothing was saved.'; end if;
    select * into v_item from bios101_grade_items where key = x ->> 'item' and points > 0;
    if not found then raise exception 'One column is not in the gradebook. Nothing was saved.'; end if;
    if coalesce(jsonb_typeof(x -> 'score'), 'null') not in ('number', 'null') or coalesce(jsonb_typeof(x -> 'excused'), 'null') not in ('boolean', 'null')
       or coalesce(jsonb_typeof(x -> 'old_score'), 'null') not in ('number', 'null') or coalesce(jsonb_typeof(x -> 'old_excused'), 'null') not in ('boolean', 'null') then
      raise exception '% for %: the score must be a number. Nothing was saved.', v_item.label, v_who;
    end if;
    v_score := (x ->> 'score')::numeric;
    v_old_score := (x ->> 'old_score')::numeric;
    v_ex := coalesce((x ->> 'excused')::boolean, false);
    if v_score < 0 or v_score > v_item.points then
      raise exception '% for %: the score must be from 0 to %. Nothing was saved.', v_item.label, v_who, trim_scale(v_item.points);
    end if;
    if v_score <> round(v_score, 2) then raise exception '% for %: use 2 decimals at most. Nothing was saved.', v_item.label, v_who; end if;
    if v_ex and v_score is not null then raise exception '% for %: excused work has no score. Nothing was saved.', v_item.label, v_who; end if;
    if v_ex and v_item.kind = 'extra' then raise exception '% for %: extra credit cannot be excused. Leave it blank. Nothing was saved.', v_item.label, v_who; end if;

    v_cur_score := null; v_cur_ex := false;
    select score, excused into v_cur_score, v_cur_ex from bios101_grade_scores where email = v_email and item = v_item.key;
    v_cur_ex := coalesce(v_cur_ex, false);
    continue when v_cur_score is not distinct from v_score and v_cur_ex = v_ex;   -- already saved
    if v_cur_score is distinct from v_old_score or v_cur_ex <> coalesce((x ->> 'old_excused')::boolean, false) then
      raise exception '% for % was changed somewhere else. Nothing was saved. Load the latest scores, check it, then save again.', v_item.label, v_who;
    end if;
    insert into bios101_grade_scores (email, item, score, excused, updated_by) values (v_email, v_item.key, v_score, v_ex, v_me)
    on conflict (email, item) do update set score = excluded.score, excused = excluded.excused, updated_at = now(), updated_by = excluded.updated_by;
    insert into bios101_grade_changes (changed_by, student_email, what, old, new)
    values (v_me, v_email, v_item.key, jsonb_build_object('score', v_cur_score, 'excused', v_cur_ex), jsonb_build_object('score', v_score, 'excused', v_ex));
    v_saved := v_saved + 1;
  end loop;
  return bios101_grades_load(p_session) || jsonb_build_object('saved', v_saved);
end;
$$;

-- p_items = [{key, label, points}]. Changes names and points only; 0 points = not used this term.
create or replace function bios101_grades_items_set(p_session uuid, p_items jsonb)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  v_me text := bios101_grades_need_edit(p_session);
  x jsonb;
  v_item bios101_grade_items;
  v_label text;
  v_points numeric;
  v_high numeric;
begin
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) not between 1 and 100 then raise exception 'There is nothing to save.'; end if;
  perform pg_advisory_xact_lock(hashtext('bios101_grades'));
  for x in select * from jsonb_array_elements(p_items) loop
    select * into v_item from bios101_grade_items where key = x ->> 'key';
    if not found then raise exception 'One item is not in the gradebook. Nothing was saved.'; end if;
    v_label := regexp_replace(trim(coalesce(x ->> 'label', v_item.label)), '\s+', ' ', 'g');
    if v_label = '' or char_length(v_label) > 60 then raise exception '%: type a name (60 letters at most). Nothing was saved.', v_item.label; end if;
    if jsonb_typeof(x -> 'points') is distinct from 'number' then raise exception '%: type the points as a number. Nothing was saved.', v_item.label; end if;
    v_points := (x ->> 'points')::numeric;
    if v_points < 0 or v_points > 1000 or v_points <> round(v_points, 2) then raise exception '%: points must be from 0 to 1000, with 2 decimals at most. Nothing was saved.', v_item.label; end if;
    continue when v_label = v_item.label and v_points = v_item.points;
    if exists (select 1 from bios101_grade_items where lower(label) = lower(v_label) and key <> v_item.key) then
      raise exception 'Two items cannot have the same name: %. Nothing was saved.', v_label;
    end if;
    if v_points <> v_item.points then
      select max(score) into v_high from bios101_grade_scores where item = v_item.key;
      if v_points = 0 and exists (select 1 from bios101_grade_scores where item = v_item.key and (score is not null or excused)) then
        raise exception '%: students already have scores, so it cannot be turned off. Nothing was saved.', v_item.label;
      end if;
      if v_high > v_points then raise exception '%: a student already has %, so the points cannot be lower than that. Nothing was saved.', v_item.label, trim_scale(v_high); end if;
    end if;
    update bios101_grade_items set label = v_label, points = v_points where key = v_item.key;
    insert into bios101_grade_changes (changed_by, what, old, new)
    values (v_me, v_item.key, jsonb_build_object('label', v_item.label, 'points', v_item.points), jsonb_build_object('label', v_label, 'points', v_points));
  end loop;
  if (select count(distinct points) from bios101_grade_items where kind = 'quiz' and points > 0) > 1 then
    raise exception 'Every quiz must be worth the same points, because the lowest one is dropped. Nothing was saved.';
  end if;
  return bios101_grades_load(p_session);
end;
$$;

-- p_letters = [{letter, min}]. Replaces the whole scale.
create or replace function bios101_grades_letters_set(p_session uuid, p_letters jsonb)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  v_me text := bios101_grades_need_edit(p_session);
  v_n int;
  v_old jsonb;
  v_new jsonb;
begin
  if jsonb_typeof(p_letters) is distinct from 'array' then raise exception 'There is nothing to save.'; end if;
  v_n := jsonb_array_length(p_letters);
  if v_n not between 2 and 20 then raise exception 'The scale needs 2 to 20 letters.'; end if;
  if exists (select 1 from jsonb_array_elements(p_letters) x
             where coalesce(x ->> 'letter', '') !~ '^[A-Z][+-]?$' or jsonb_typeof(x -> 'min') is distinct from 'number') then
    raise exception 'Each step needs a letter, such as B+, and a number from 0 to 100.';
  end if;
  if exists (select 1 from jsonb_array_elements(p_letters) x
             where (x ->> 'min')::numeric not between 0 and 100 or (x ->> 'min')::numeric <> round((x ->> 'min')::numeric, 2)) then
    raise exception 'Each number must be from 0 to 100, with 2 decimals at most.';
  end if;
  if (select count(distinct x ->> 'letter') from jsonb_array_elements(p_letters) x) <> v_n
     or (select count(distinct (x ->> 'min')::numeric) from jsonb_array_elements(p_letters) x) <> v_n then
    raise exception 'Each letter and each number can be used only once.';
  end if;
  if not exists (select 1 from jsonb_array_elements(p_letters) x where (x ->> 'min')::numeric = 0) then
    raise exception 'The lowest letter must start at 0.';
  end if;
  perform pg_advisory_xact_lock(hashtext('bios101_grades'));
  v_old := bios101_grades_setup() -> 'letters';
  delete from bios101_grade_letters where true;
  insert into bios101_grade_letters (letter, min_pct) select x ->> 'letter', (x ->> 'min')::numeric from jsonb_array_elements(p_letters) x;
  v_new := bios101_grades_setup() -> 'letters';
  if v_old is distinct from v_new then
    insert into bios101_grade_changes (changed_by, what, old, new) values (v_me, 'Letter scale', v_old, v_new);
  end if;
  return bios101_grades_load(p_session);
end;
$$;

-- late_until: a date and time as typed, Chicago time ('2027-05-04T16:50'), or null for none.
-- final: 'yes' marks the lab scores final now, null takes the mark off.
create or replace function bios101_grades_setting_set(p_session uuid, p_what text, p_value text)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  v_me text := bios101_grades_need_edit(p_session);
  v_key text;
  v_old jsonb;
  v_new jsonb;
  v_at timestamptz;
begin
  if p_what = 'late_until' then
    v_key := 'grades_late_until';
    if coalesce(p_value, '') <> '' then
      if p_value !~ '^\d{4}-\d\d-\d\dT\d\d:\d\d$' then raise exception 'Pick a date and a time.'; end if;
      begin
        v_at := p_value::timestamp at time zone 'America/Chicago';
      exception when others then
        raise exception 'That is not a real date and time.';
      end;
    end if;
  elsif p_what = 'final' then
    v_key := 'grades_final_at';
    if coalesce(p_value, '') not in ('yes', '') then raise exception 'Unknown setting.'; end if;
    if p_value = 'yes' then v_at := now(); end if;
  else
    raise exception 'Unknown setting.';
  end if;
  select value into v_old from bios101_settings where key = v_key;
  if v_at is null then
    delete from bios101_settings where key = v_key;
  else
    v_new := to_jsonb(to_char(v_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'));
    insert into bios101_settings (key, value) values (v_key, v_new) on conflict (key) do update set value = excluded.value, updated_at = now();
  end if;
  if v_old is distinct from v_new then
    insert into bios101_grade_changes (changed_by, what, old, new)
    values (v_me, case p_what when 'final' then 'Scores are final' else 'Late work accepted until' end, v_old, v_new);
  end if;
  return bios101_grades_load(p_session);
end;
$$;

-- ---------- Who may call what ----------
revoke execute on function bios101_grades_can_edit(uuid), bios101_grades_need_edit(uuid), bios101_grades_need_instructor(uuid),
  bios101_grades_letter(numeric, numeric), bios101_grades_shown(numeric, numeric), bios101_grades_totals(text), bios101_grades_setup(),
  bios101_grades_scores_of(text), bios101_grades_payload(text) from public, anon, authenticated;
grant execute on function bios101_grades_can_edit(uuid), bios101_grades_need_edit(uuid), bios101_grades_need_instructor(uuid),
  bios101_grades_letter(numeric, numeric), bios101_grades_shown(numeric, numeric), bios101_grades_totals(text), bios101_grades_setup(),
  bios101_grades_scores_of(text), bios101_grades_payload(text) to service_role;

revoke execute on function bios101_grades_mine(uuid), bios101_grades_view_as(uuid, text), bios101_grades_load(uuid), bios101_grades_history(uuid, text),
  bios101_grades_save(uuid, jsonb), bios101_grades_items_set(uuid, jsonb), bios101_grades_letters_set(uuid, jsonb), bios101_grades_setting_set(uuid, text, text) from public;
grant execute on function bios101_grades_mine(uuid), bios101_grades_view_as(uuid, text), bios101_grades_load(uuid), bios101_grades_history(uuid, text),
  bios101_grades_save(uuid, jsonb), bios101_grades_items_set(uuid, jsonb), bios101_grades_letters_set(uuid, jsonb), bios101_grades_setting_set(uuid, text, text) to anon, authenticated;

commit;
