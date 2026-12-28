-- BIOS101 gradebook tools. Run after bios101-grades.sql and bios101-work.sql. Safe to re-run; keeps every row.
-- ADDS ONLY: two tables' worth of new functions and one new table. No function that is live now is replaced,
-- and no student score, saved work or setting that exists now is changed.
--   instructors  bios101_grades_tools      statuses, calculated columns, final note
--                bios101_grades_activity   who has saved work on an activity, and when (never the work itself)
--   owner only   bios101_grades_status_set, _columns_set, _note_set, _item_add, _item_remove
-- A student's status is kept apart from the class list and is never part of what a student receives.
begin;

create table if not exists bios101_grade_status (
  email text primary key check (email = lower(trim(email))),
  status text not null check (status in ('dropped', 'medical', 'other')),
  updated_at timestamptz not null default now(),
  updated_by text not null
);
alter table bios101_grade_status enable row level security;
revoke all on bios101_grade_status from public, anon, authenticated;
grant all on bios101_grade_status to service_role;

create or replace function bios101_grades_tools(p_session uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  perform bios101_grades_need_instructor(p_session);
  return jsonb_build_object(
    'status', coalesce((select jsonb_object_agg(email, status) from bios101_grade_status), '{}'::jsonb),
    'columns', coalesce((select value from bios101_settings where key = 'grades_columns'), '[]'::jsonb),
    'note', coalesce((select value #>> '{}' from bios101_settings where key = 'grades_final_note'), ''));
end;
$$;

create or replace function bios101_grades_status_set(p_session uuid, p_student text, p_status text)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  v_me text := bios101_grades_need_edit(p_session);
  v_email text := lower(trim(p_student));
  v_old text;
  v_new text := nullif(p_status, '');
begin
  if not exists (select 1 from bios101_students s where s.email = v_email
                 and not exists (select 1 from bios101_instructors i where i.email = s.email)) then
    raise exception 'That person is not a student on the class list.';
  end if;
  if v_new is not null and v_new not in ('dropped', 'medical', 'other') then raise exception 'Unknown status.'; end if;
  select status into v_old from bios101_grade_status where email = v_email;
  if v_old is not distinct from v_new then return bios101_grades_tools(p_session); end if;
  if v_new is null then
    delete from bios101_grade_status where email = v_email;
  else
    insert into bios101_grade_status (email, status, updated_by) values (v_email, v_new, v_me)
    on conflict (email) do update set status = excluded.status, updated_at = now(), updated_by = excluded.updated_by;
  end if;
  insert into bios101_grade_changes (changed_by, student_email, what, old, new)
  values (v_me, v_email, 'Status', jsonb_build_object('text', coalesce(v_old, 'active')), jsonb_build_object('text', coalesce(v_new, 'active')));
  return bios101_grades_tools(p_session);
end;
$$;

-- p_columns = [{label, formula, max}]. Replaces the list. The formula is only ever read by the page's own small calculator.
create or replace function bios101_grades_columns_set(p_session uuid, p_columns jsonb)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  v_me text := bios101_grades_need_edit(p_session);
  v_old jsonb;
begin
  if jsonb_typeof(p_columns) is distinct from 'array' or jsonb_array_length(p_columns) > 20 then raise exception 'Twenty calculated columns at most.'; end if;
  if exists (select 1 from jsonb_array_elements(p_columns) x
             where coalesce(char_length(x ->> 'label'), 0) not between 1 and 40
                or coalesce(char_length(x ->> 'formula'), 0) not between 1 and 300
                or (x ->> 'formula') !~ '^[a-z0-9_+*/()., -]+$'
                or coalesce(jsonb_typeof(x -> 'max'), 'null') not in ('number', 'null')) then
    raise exception 'Each column needs a short name and a formula.';
  end if;
  select value into v_old from bios101_settings where key = 'grades_columns';
  insert into bios101_settings (key, value) values ('grades_columns', p_columns) on conflict (key) do update set value = excluded.value, updated_at = now();
  if coalesce(v_old, '[]'::jsonb) is distinct from p_columns then
    insert into bios101_grade_changes (changed_by, what, old, new)
    values (v_me, 'Calculated columns',
      jsonb_build_object('text', coalesce((select string_agg(x ->> 'label', ', ') from jsonb_array_elements(coalesce(v_old, '[]'::jsonb)) x), 'none')),
      jsonb_build_object('text', coalesce((select string_agg(x ->> 'label', ', ') from jsonb_array_elements(p_columns) x), 'none')));
  end if;
  return bios101_grades_tools(p_session);
end;
$$;

create or replace function bios101_grades_note_set(p_session uuid, p_note text)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  v_me text := bios101_grades_need_edit(p_session);
  v_old text;
  v_new text := trim(coalesce(p_note, ''));
begin
  if char_length(v_new) > 1000 then raise exception 'The note is too long (1000 letters at most).'; end if;
  select value #>> '{}' into v_old from bios101_settings where key = 'grades_final_note';
  if coalesce(v_old, '') = v_new then return bios101_grades_tools(p_session); end if;
  insert into bios101_settings (key, value) values ('grades_final_note', to_jsonb(v_new)) on conflict (key) do update set value = excluded.value, updated_at = now();
  insert into bios101_grade_changes (changed_by, what, old, new)
  values (v_me, 'Final note', jsonb_build_object('text', coalesce(v_old, '')), jsonb_build_object('text', v_new));
  return bios101_grades_tools(p_session);
end;
$$;

create or replace function bios101_grades_item_add(p_session uuid, p_label text, p_points numeric, p_kind text, p_half int)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  v_me text := bios101_grades_need_edit(p_session);
  v_label text := regexp_replace(trim(coalesce(p_label, '')), '\s+', ' ', 'g');
  v_key text;
  v_pos int;
begin
  if v_label = '' or char_length(v_label) > 60 then raise exception 'Type a name (60 letters at most).'; end if;
  if p_points is null or p_points <= 0 or p_points > 1000 or p_points <> round(p_points, 2) then raise exception 'Points must be above 0, at most 1000, with 2 decimals at most.'; end if;
  if coalesce(p_kind, '') not in ('work', 'quiz', 'exam', 'extra') then raise exception 'Unknown kind of work.'; end if;
  if p_kind <> 'extra' and coalesce(p_half, 0) not in (1, 2) then raise exception 'Pick the first or the second half.'; end if;
  perform pg_advisory_xact_lock(hashtext('bios101_grades'));
  if exists (select 1 from bios101_grade_items where lower(label) = lower(v_label)) then raise exception 'There is already an item named %.', v_label; end if;
  if p_kind = 'quiz' and exists (select 1 from bios101_grade_items where kind = 'quiz' and points > 0 and points <> p_points) then
    raise exception 'Every quiz must be worth the same points, because the lowest one is dropped.';
  end if;
  select coalesce(max(pos), 0) + 1 into v_pos from bios101_grade_items;
  v_key := 'x_' || v_pos || '_' || substr(md5(random()::text), 1, 6);
  insert into bios101_grade_items (key, label, points, kind, half, pos) values (v_key, v_label, p_points, p_kind, case when p_kind = 'extra' then 3 else p_half end, v_pos);
  insert into bios101_grade_changes (changed_by, what, old, new)
  values (v_me, v_label, jsonb_build_object('text', 'not in the gradebook'), jsonb_build_object('text', 'added, ' || trim_scale(p_points) || ' points'));
  return bios101_grades_load(p_session);
end;
$$;

-- Removes an item and its scores. Every score is written to the change history first, so nothing is lost without a record.
-- p_scores = how many scores the page showed: if the number is different now, nothing is removed.
create or replace function bios101_grades_item_remove(p_session uuid, p_key text, p_scores int)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  v_me text := bios101_grades_need_edit(p_session);
  v_item bios101_grade_items;
  v_n int;
begin
  perform pg_advisory_xact_lock(hashtext('bios101_grades'));
  select * into v_item from bios101_grade_items where key = p_key;
  if not found then raise exception 'That item is not in the gradebook.'; end if;
  select count(*) into v_n from bios101_grade_scores where item = p_key and (score is not null or excused);
  if v_n is distinct from p_scores then raise exception 'The scores on % changed. Load the latest scores and check again.', v_item.label; end if;
  insert into bios101_grade_changes (changed_by, student_email, what, old, new)
  select v_me, email, v_item.label, jsonb_build_object('score', score, 'excused', excused), jsonb_build_object('text', 'item removed')
  from bios101_grade_scores where item = p_key and (score is not null or excused);
  insert into bios101_grade_changes (changed_by, what, old, new)
  values (v_me, v_item.label, jsonb_build_object('text', trim_scale(v_item.points) || ' points'), jsonb_build_object('text', 'removed with ' || v_n || ' scores'));
  delete from bios101_grade_scores where item = p_key;
  delete from bios101_grade_items where key = p_key;
  return bios101_grades_load(p_session);
end;
$$;

-- Who has saved work on an activity, and when. Only names from the shared list; never the work itself.
create or replace function bios101_grades_activity(p_session uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  perform bios101_grades_need_instructor(p_session);
  return coalesce((
    select jsonb_agg(jsonb_build_object('email', w.email, 'name', w.name, 'at', w.updated_at))
    from bios101_work w
    join bios101_students s on s.email = w.email
    where w.value is not null and bios101_work_shared(w.name) and w.name !~ '^bios101\.mastery\.'
      and not exists (select 1 from bios101_instructors i where i.email = w.email)), '[]'::jsonb);
end;
$$;

revoke execute on function bios101_grades_tools(uuid), bios101_grades_status_set(uuid, text, text), bios101_grades_columns_set(uuid, jsonb),
  bios101_grades_note_set(uuid, text), bios101_grades_item_add(uuid, text, numeric, text, int), bios101_grades_item_remove(uuid, text, int),
  bios101_grades_activity(uuid) from public;
grant execute on function bios101_grades_tools(uuid), bios101_grades_status_set(uuid, text, text), bios101_grades_columns_set(uuid, jsonb),
  bios101_grades_note_set(uuid, text), bios101_grades_item_add(uuid, text, numeric, text, int), bios101_grades_item_remove(uuid, text, int),
  bios101_grades_activity(uuid) to anon, authenticated;

commit;
