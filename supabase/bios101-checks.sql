-- BIOS101: the microscope check. The instructor watches each student: start at 4X, focus, estimate, convert. All four = pass.
-- Run after bios101-grades.sql and bios101-grades-tools.sql. Safe to re-run; keeps every row.
-- ADDS ONLY: two new tables and new functions. No table, function, score or setting that is live now is changed by running it.
--   instructors  bios101_checks_load, bios101_checks_save, bios101_checks_undo
--   owner only   bios101_checks_link: which gradebook item gets the points of a lab's check. No link = nothing goes to the gradebook.
--   student      bios101_checks_mine: session -> email -> that student's own checks, never who watched
-- Points: a pass fills in the linked item, only when it is still blank and not excused. A typed score is never replaced.
begin;

create table if not exists bios101_checks (
  id uuid primary key,                       -- made by the page, so a second try at sending never counts twice
  at timestamptz not null default now(),
  email text not null check (email = lower(trim(email))),
  lab int not null check (lab between 1 and 10),
  steps jsonb not null,                      -- {"start":true,"focus":true,"size":true,"convert":false}
  pass boolean not null,
  slide text not null default '' check (char_length(slide) <= 40),
  lens int check (lens in (4, 10, 40)),
  fit numeric(8,2) check (fit > 0),          -- how many fit across the field
  unit text check (unit in ('um', 'nm', 'cm', 'm', 'km')),
  watched_by text not null,
  undone boolean not null default false      -- Undo keeps the row
);
create index if not exists bios101_checks_email_idx on bios101_checks (email, lab);

create table if not exists bios101_check_items (
  lab int primary key check (lab between 1 and 10),
  item text not null unique references bios101_grade_items(key) on delete cascade
);

alter table bios101_checks enable row level security;
alter table bios101_check_items enable row level security;
revoke all on bios101_checks, bios101_check_items from public, anon, authenticated;
grant all on bios101_checks, bios101_check_items to service_role;

-- Puts the points of every pass in the linked item, where that score is still blank
create or replace function bios101_checks_post(p_me text, p_lab int)
returns int language plpgsql volatile security definer set search_path = public as $$
declare
  v_item bios101_grade_items;
  r record;
  v_n int := 0;
begin
  select i.* into v_item from bios101_check_items c join bios101_grade_items i on i.key = c.item where c.lab = p_lab and i.points > 0;
  if not found then return 0; end if;
  perform pg_advisory_xact_lock(hashtext('bios101_grades'));   -- the same lock as the gradebook
  for r in select distinct c.email from bios101_checks c
            join bios101_students s on s.email = c.email
            left join bios101_grade_scores g on g.email = c.email and g.item = v_item.key
           where c.lab = p_lab and c.pass and not c.undone and g.score is null and not coalesce(g.excused, false) loop
    insert into bios101_grade_scores (email, item, score, excused, updated_by) values (r.email, v_item.key, v_item.points, false, p_me)
    on conflict (email, item) do update set score = excluded.score, updated_at = now(), updated_by = excluded.updated_by;
    insert into bios101_grade_changes (changed_by, student_email, what, old, new)
    values (p_me, r.email, v_item.key, jsonb_build_object('score', null, 'excused', false), jsonb_build_object('score', v_item.points, 'excused', false, 'from', 'check'));
    v_n := v_n + 1;
  end loop;
  return v_n;
end;
$$;

create or replace function bios101_checks_load(p_session uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  perform bios101_grades_need_instructor(p_session);
  return jsonb_build_object(
    'can_edit', bios101_grades_can_edit(p_session),
    'today', to_char(now() at time zone 'America/Chicago', 'YYYY-MM-DD'),
    'links', coalesce((select jsonb_agg(jsonb_build_object('lab', c.lab, 'item', i.key, 'label', i.label, 'points', i.points) order by c.lab)
                       from bios101_check_items c join bios101_grade_items i on i.key = c.item), '[]'::jsonb),
    'items', coalesce((select jsonb_agg(jsonb_build_object('key', key, 'label', label, 'points', points) order by pos)
                       from bios101_grade_items where kind = 'work' and points > 0), '[]'::jsonb),
    'students', coalesce((select jsonb_agg(jsonb_build_object('email', s.email, 'name', s.display_name, 'section', s.section) order by lower(s.display_name), s.email)
                          from bios101_students s
                          where not exists (select 1 from bios101_instructors i where i.email = s.email)
                            and not exists (select 1 from bios101_grade_status g where g.email = s.email and g.status = 'dropped')), '[]'::jsonb),
    'checks', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'email', c.email, 'lab', c.lab, 'steps', c.steps, 'pass', c.pass,
                                 'day', to_char(c.at at time zone 'America/Chicago', 'YYYY-MM-DD')) order by c.at)
                        from bios101_checks c join bios101_students s on s.email = c.email where not c.undone), '[]'::jsonb));
end;
$$;

-- p_rows = [{id, email, lab, steps, slide, lens, fit, unit}]. All of them are saved, or none.
create or replace function bios101_checks_save(p_session uuid, p_rows jsonb)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  v_me text := bios101_grades_need_instructor(p_session);
  x jsonb;
  k text;
  v_email text;
  v_pass boolean;
  v_lab int;
begin
  if jsonb_typeof(p_rows) is distinct from 'array' or jsonb_array_length(p_rows) not between 1 and 30 then raise exception 'There is nothing to save.'; end if;
  for x in select * from jsonb_array_elements(p_rows) loop
    v_email := lower(trim(x ->> 'email'));
    if not exists (select 1 from bios101_students s where s.email = v_email)
       or exists (select 1 from bios101_instructors i where i.email = v_email) then
      raise exception 'That person is not a student on the class list. Nothing was saved.';
    end if;
    v_pass := true;
    foreach k in array array['start', 'focus', 'size', 'convert'] loop
      if coalesce(jsonb_typeof(x -> 'steps' -> k), '') <> 'boolean' then raise exception 'One step is missing. Nothing was saved.'; end if;
      v_pass := v_pass and (x -> 'steps' ->> k)::boolean;
    end loop;
    v_lab := (x ->> 'lab')::int;
    insert into bios101_checks (id, email, lab, steps, pass, slide, lens, fit, unit, watched_by)
    values ((x ->> 'id')::uuid, v_email, v_lab,
            jsonb_build_object('start', x -> 'steps' -> 'start', 'focus', x -> 'steps' -> 'focus', 'size', x -> 'steps' -> 'size', 'convert', x -> 'steps' -> 'convert'),
            v_pass, left(trim(coalesce(x ->> 'slide', '')), 40), (x ->> 'lens')::int, (x ->> 'fit')::numeric, x ->> 'unit', v_me)
    on conflict (id) do nothing;
    if v_pass and bios101_grades_can_edit(p_session) then perform bios101_checks_post(v_me, v_lab); end if;
  end loop;
  return bios101_checks_load(p_session);
end;
$$;

-- Takes a check back. Points that came from it are taken out too, unless somebody changed that score later.
create or replace function bios101_checks_undo(p_session uuid, p_id uuid)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  v_me text := bios101_grades_need_instructor(p_session);
  c bios101_checks;
  v_item text;
  v_last jsonb;
begin
  update bios101_checks set undone = true where id = p_id and not undone returning * into c;
  if found and c.pass and bios101_grades_can_edit(p_session)
     and not exists (select 1 from bios101_checks o where o.email = c.email and o.lab = c.lab and o.pass and not o.undone) then
    perform pg_advisory_xact_lock(hashtext('bios101_grades'));
    select item into v_item from bios101_check_items where lab = c.lab;
    select h.new into v_last from bios101_grade_changes h where h.student_email = c.email and h.what = v_item order by h.id desc limit 1;
    if v_last ->> 'from' = 'check' then
      update bios101_grade_scores set score = null, updated_at = now(), updated_by = v_me where email = c.email and item = v_item;
      insert into bios101_grade_changes (changed_by, student_email, what, old, new)
      values (v_me, c.email, v_item, jsonb_build_object('score', v_last -> 'score', 'excused', false), jsonb_build_object('score', null, 'excused', false));
    end if;
  end if;
  return bios101_checks_load(p_session);
end;
$$;

-- p_item null = no link any more. Scores that are already in the gradebook stay.
create or replace function bios101_checks_link(p_session uuid, p_lab int, p_item text)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  v_me text := bios101_grades_need_edit(p_session);
begin
  if p_lab is null or p_lab not between 1 and 10 then raise exception 'Pick a lab.'; end if;
  if p_item is not null and not exists (select 1 from bios101_grade_items where key = p_item and kind = 'work' and points > 0) then raise exception 'That item is not in the gradebook.'; end if;
  if exists (select 1 from bios101_check_items where item = p_item and lab <> p_lab) then raise exception 'That item already belongs to the check of another lab.'; end if;
  delete from bios101_check_items where lab = p_lab;
  if p_item is not null then
    insert into bios101_check_items (lab, item) values (p_lab, p_item);
    perform bios101_checks_post(v_me, p_lab);
  end if;
  return bios101_checks_load(p_session);
end;
$$;

create or replace function bios101_checks_mine(p_session uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_email text := bios101_session_email(p_session);
begin
  if v_email is null then raise exception 'Your sign-in has ended. Please sign in again.'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('lab', c.lab, 'pass', c.pass, 'steps', c.steps,
                            'day', to_char(c.at at time zone 'America/Chicago', 'YYYY-MM-DD')) order by c.at)
                   from bios101_checks c where c.email = v_email and not c.undone), '[]'::jsonb);
end;
$$;

revoke execute on function bios101_checks_post(text, int) from public, anon, authenticated;
grant execute on function bios101_checks_post(text, int) to service_role;
revoke execute on function bios101_checks_load(uuid), bios101_checks_save(uuid, jsonb), bios101_checks_undo(uuid, uuid),
  bios101_checks_link(uuid, int, text), bios101_checks_mine(uuid) from public;
grant execute on function bios101_checks_load(uuid), bios101_checks_save(uuid, jsonb), bios101_checks_undo(uuid, uuid),
  bios101_checks_link(uuid, int, text), bios101_checks_mine(uuid) to anon, authenticated;
notify pgrst, 'reload schema';
commit;

-- Check after running: expect 5 functions and 0 checks
select (select count(*) from pg_proc where proname in ('bios101_checks_load', 'bios101_checks_save', 'bios101_checks_undo', 'bios101_checks_link', 'bios101_checks_mine')) as functions,
       (select count(*) from bios101_checks) as checks;
