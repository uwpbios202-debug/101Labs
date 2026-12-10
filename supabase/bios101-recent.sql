-- BIOS101: let the mastery meter follow a student across devices.
-- Returns the student's last checks for one tool + level (oldest first) from bios101_attempts.
-- Safe to re-run. Apply in the Supabase SQL editor of the bios101 project.
begin;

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

-- check: select jsonb_array_length(bios101_recent(l.id, 'traintrack', 'medium', 30)) from bios101_login_links l where l.status = 'active' limit 1;
