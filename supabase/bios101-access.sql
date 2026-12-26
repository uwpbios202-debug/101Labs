-- BIOS101: who may do what. Run after bios101-schema.sql and bios101-insights.sql. Safe to re-run.
--   student     a row in bios101_students
--   limited     a student with allowed_pages set: only those pages (empty = the whole site)
--   instructor  also a row in bios101_instructors: sees every section
--   owner       the instructor with is_owner: the only one who changes scores, the class list and the settings
begin;

alter table bios101_students add column if not exists allowed_pages text[];
-- opens_labs: a limited student whose labs open one after the other (see bios101_open_pages)
alter table bios101_students add column if not exists opens_labs boolean not null default false;
alter table bios101_instructors add column if not exists is_owner boolean not null default false;

insert into bios101_instructors (email, is_owner) values ('harria01@uwp.edu', true)
on conflict (email) do update set is_owner = true;

-- Checks for other database functions (pages cannot call these two).
create or replace function bios101_session_is_instructor(p_session uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from bios101_instructors i where i.email = bios101_session_email(p_session));
$$;

create or replace function bios101_session_is_owner(p_session uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from bios101_instructors i where i.email = bios101_session_email(p_session) and i.is_owner);
$$;

revoke execute on function bios101_session_is_instructor(uuid), bios101_session_is_owner(uuid) from public, anon, authenticated;
grant execute on function bios101_session_is_instructor(uuid), bios101_session_is_owner(uuid) to service_role;

-- The pages a limited student can open now (null = every page). An entry that ends in /* is a whole folder.
-- With opens_labs: any metric try opens Lab 1; any Lab 1 work after that opens the Lab 2 Pre-Lab. Right or wrong does not matter.
-- A row in bios101_work is real work: pages never save a blank sheet. An opened lab stays open, also when the work is cleared.
create or replace function bios101_open_pages(p_email text)
returns text[] language plpgsql stable security definer set search_path = public as $$
declare
  v_pages text[];
  v_opens boolean;
  v_metric text[] := array['uwp_metric_train_tracks', 'bios101-find1-best', 'bios101-find1-best-p2', 'bios101.mcatStyle.v1',
                           'bios101.prefixCheck.v1', 'bios101.metricPath', 'bios101.onPaper.v1'];
begin
  select s.allowed_pages, s.opens_labs into v_pages, v_opens from bios101_students s where s.email = p_email;
  if coalesce(cardinality(v_pages), 0) = 0 then return null; end if;
  if not v_opens then return v_pages; end if;
  if not exists (select 1 from bios101_attempts a where a.email = p_email)
     and not exists (select 1 from bios101_work w where w.email = p_email and (w.name = any (v_metric) or w.name like 'bios101.mastery.%')) then
    return v_pages;
  end if;
  v_pages := v_pages || '/101Labs/01_Science_of_Biology/*'::text;
  if exists (select 1 from bios101_work w where w.email = p_email and (w.name like 'lab1.%' or w.name = any (array[
      'bios101.fieldDiameter.v1', 'anabaenaSizingLab', 'cheekCellSizingLab', 'bios101.tableCoverslip.v1', 'bio101_assessment_v1',
      'uwp_lab1_metacognition', 'metacognitionDiscoveryLab', 'bios101.scienceTerms.v1', 'bios101.pseudoscience.v1',
      'bios101.scienceDetective.v1', 'bios101.case-astrology.v1', 'bios101.case-emily.v1', 'bios101.case-crystals.v1']))) then
    v_pages := v_pages || array['/101Labs/02_Eukaryotes/index.html', '/101Labs/02_Eukaryotes/prelab/*'];
  end if;
  return v_pages;
end;
$$;
revoke execute on function bios101_open_pages(text) from public, anon, authenticated;
grant execute on function bios101_open_pages(text) to service_role;

-- Who am I: the same answer as before, plus owner and allowed_pages (null = every page).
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
      'instructor', bios101_session_is_instructor(p_session),
      'owner', bios101_session_is_owner(p_session),
      'allowed_pages', to_jsonb(bios101_open_pages(s.email)),
      'expires_at', (select value #>> '{}' from bios101_settings where key = 'sessions_expire_at'))
    from bios101_students s where s.email = v_email);
end;
$$;
revoke execute on function bios101_me(uuid) from public;
grant execute on function bios101_me(uuid) to anon, authenticated;

commit;
