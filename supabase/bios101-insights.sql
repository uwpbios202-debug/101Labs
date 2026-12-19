-- BIOS101: student "what trips me up" history + instructor "where the class is stuck" view.
-- Safe to re-run. Apply in the Supabase SQL editor of the bios101 project.
begin;

-- Sign-in needs a class-list row. The instructor gets one (section INSTRUCTOR); the class views below leave instructors out.
insert into bios101_students (email, display_name, section)
values ('harria01@uwp.edu', 'Albert Harris', 'INSTRUCTOR')
on conflict do nothing;

-- Mastery per student / activity / level: last 10 checks, 8+ correct, on 2+ different (Central) days.
create or replace function bios101_mastery_core(p_email text default null)
returns table (email text, activity text, level text, n int, ok int, days int, mastered boolean)
language sql stable security definer set search_path = public as $$
  with r as (
    select a.email, a.activity, a.level, a.correct, a.created_at,
           row_number() over (partition by a.email, a.activity, a.level order by a.created_at desc) as rn
    from bios101_attempts a
    where p_email is null or a.email = p_email)
  select r.email, r.activity, r.level,
         count(*)::int,
         (count(*) filter (where r.correct))::int,
         count(distinct (r.created_at at time zone 'America/Chicago')::date)::int,
         (count(*) >= 10 and count(*) filter (where r.correct) >= 8
          and count(distinct (r.created_at at time zone 'America/Chicago')::date) >= 2)
  from r where r.rn <= 10
  group by r.email, r.activity, r.level;
$$;

-- One student's history.
create or replace function bios101_my_errors_core(p_email text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'mastery', (select coalesce(jsonb_agg(jsonb_build_object('activity', m.activity, 'level', m.level, 'n', m.n, 'ok', m.ok, 'days', m.days, 'mastered', m.mastered)
                                          order by m.activity, m.level), '[]'::jsonb)
                from bios101_mastery_core(p_email) m),
    'errors', (select coalesce(jsonb_agg(jsonb_build_object('activity', x.activity, 'level', x.level, 'error', x.err, 'n', x.n) order by x.n desc), '[]'::jsonb)
               from (select a.activity, a.level, coalesce(a.result ->> 'error_type', 'unclassified') as err, count(*) as n
                     from bios101_attempts a where a.email = p_email and not a.correct
                     group by 1, 2, 3) x),
    'recent_misses', (select coalesce(jsonb_agg(jsonb_build_object('t', y.ms, 'activity', y.activity, 'level', y.level, 'problem', y.problem, 'error', y.err, 'conf', y.conf) order by y.ms desc), '[]'::jsonb)
                      from (select (extract(epoch from a.created_at) * 1000)::bigint as ms, a.activity, a.level, a.problem,
                                   coalesce(a.result ->> 'error_type', 'unclassified') as err, a.result ->> 'confidence' as conf
                            from bios101_attempts a where a.email = p_email and not a.correct
                            order by a.created_at desc limit 10) y),
    'calibration', (select jsonb_build_object(
                      'sure_n', count(*) filter (where z.conf = 'sure'),
                      'sure_ok', count(*) filter (where z.conf = 'sure' and z.correct),
                      'unsure_n', count(*) filter (where z.conf = 'unsure'),
                      'unsure_ok', count(*) filter (where z.conf = 'unsure' and z.correct))
                    from (select a.correct, a.result ->> 'confidence' as conf
                          from bios101_attempts a where a.email = p_email
                          order by a.created_at desc limit 60) z));
$$;

-- Whole class (instructors left out).
create or replace function bios101_class_errors_core()
returns jsonb language sql stable security definer set search_path = public as $$
  with st as (
    select s.email, s.display_name, s.section from bios101_students s
    where s.email not in (select i.email from bios101_instructors i)),
  att as (select a.* from bios101_attempts a join st on st.email = a.email),
  mc as (select m.* from bios101_mastery_core(null) m join st on st.email = m.email)
  select jsonb_build_object(
    'students_total', (select count(*) from st),
    'students_started', (select count(distinct email) from att),
    'levels', (select coalesce(jsonb_agg(jsonb_build_object(
                  'activity', l.activity, 'level', l.level, 'students_started', l.started, 'students_mastered', coalesce(mm.mastered, 0),
                  'attempts', l.attempts, 'correct', l.correct) order by l.activity, l.level), '[]'::jsonb)
               from (select activity, level, count(distinct email) as started, count(*) as attempts, count(*) filter (where correct) as correct
                     from att group by activity, level) l
               left join (select activity, level, count(*) filter (where mastered) as mastered from mc group by activity, level) mm
                 on mm.activity = l.activity and mm.level = l.level),
    'errors', (select coalesce(jsonb_agg(jsonb_build_object(
                  'activity', e.activity, 'level', e.level, 'error', e.err, 'n', e.n, 'students', e.students) order by e.n desc), '[]'::jsonb)
               from (select activity, level, coalesce(result ->> 'error_type', 'unclassified') as err, count(*) as n, count(distinct email) as students
                     from att where not correct group by 1, 2, 3) e),
    'students', (select coalesce(jsonb_agg(jsonb_build_object(
                  'name', q.display_name, 'section', q.section, 'email', q.email, 'activity', q.activity, 'level', q.level,
                  'attempts', q.attempts, 'correct', q.correct, 'last10_n', q.n, 'last10_ok', q.ok, 'days', q.days, 'mastered', q.mastered,
                  'top_error', q.top_error, 'last_at', q.last_at) order by q.display_name, q.activity, q.level), '[]'::jsonb)
                 from (select st.display_name, st.section, st.email, g.activity, g.level, g.attempts, g.correct, g.last_at,
                              coalesce(m.n, 0) as n, coalesce(m.ok, 0) as ok, coalesce(m.days, 0) as days, coalesce(m.mastered, false) as mastered,
                              (select coalesce(t.result ->> 'error_type', 'unclassified')
                               from bios101_attempts t where t.email = st.email and t.activity = g.activity and t.level = g.level and not t.correct
                               group by coalesce(t.result ->> 'error_type', 'unclassified') order by count(*) desc limit 1) as top_error
                       from st
                       join (select email, activity, level, count(*) as attempts, count(*) filter (where correct) as correct, max(created_at) as last_at
                             from att group by email, activity, level) g on g.email = st.email
                       left join mc m on m.email = st.email and m.activity = g.activity and m.level = g.level) q),
    'not_started', (select coalesce(jsonb_agg(jsonb_build_object('name', st.display_name, 'section', st.section) order by st.display_name), '[]'::jsonb)
                    from st where st.email not in (select email from att)));
$$;

-- Session-checked wrappers (the only things the web pages can call).
create or replace function bios101_my_errors(p_session uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_email text := bios101_session_email(p_session);
begin
  if v_email is null then
    raise exception 'Your sign-in has ended. Please sign in again.';
  end if;
  return bios101_my_errors_core(v_email);
end;
$$;

create or replace function bios101_class_errors(p_session uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_email text := bios101_session_email(p_session);
begin
  if v_email is null or not exists (select 1 from bios101_instructors where email = v_email) then
    raise exception 'Instructor only.';
  end if;
  return bios101_class_errors_core();
end;
$$;

revoke execute on function bios101_mastery_core(text), bios101_my_errors_core(text), bios101_class_errors_core() from public, anon, authenticated;
grant execute on function bios101_mastery_core(text), bios101_my_errors_core(text), bios101_class_errors_core() to service_role;
revoke execute on function bios101_my_errors(uuid), bios101_class_errors(uuid) from public;
grant execute on function bios101_my_errors(uuid), bios101_class_errors(uuid) to anon, authenticated;

commit;

-- checks (run as the project owner in the SQL editor):
--   select bios101_my_errors_core('secondchancehousingusa@gmail.com');
--   select bios101_class_errors_core();
