-- BIOS101 live slides (instructor/live.html moves them, student/live.html follows).
-- Run after bios101-schema.sql, bios101-insights.sql and bios101-access.sql. Safe to re-run.
--   * Instructors type the slides in; they are kept here as sets.
--   * One set is live at a time. Students' pages ask bios101_live_get every few seconds (a tiny answer) and
--     fetch the slides only when the set changes.
begin;

-- slides: [{"t":"title","lines":["..",".."],"img":"https://...","alt":".."}]
create table if not exists bios101_live_decks (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 1 and 120),
  slides jsonb not null,
  updated_at timestamptz not null default now()
);

-- One row: what is on screen now. presenter is the instructor who started it.
create table if not exists bios101_live_state (
  id int primary key check (id = 1),
  deck_id bigint references bios101_live_decks(id) on delete set null,
  slide int not null default 0,
  active boolean not null default false,
  presenter text,
  updated_at timestamptz not null default now()
);
insert into bios101_live_state (id) values (1) on conflict (id) do nothing;

alter table bios101_live_decks enable row level security;
alter table bios101_live_state enable row level security;
revoke all on bios101_live_decks, bios101_live_state from anon, authenticated;
grant all on bios101_live_decks, bios101_live_state to service_role;

-- Live = started, and moved in the last 3 hours (in case nobody pressed Stop). Pages cannot call this.
create or replace function bios101_live_on()
returns boolean language sql stable security definer set search_path = public as $$
  select active and deck_id is not null and updated_at > now() - interval '3 hours' from bios101_live_state where id = 1;
$$;
revoke execute on function bios101_live_on() from public, anon, authenticated;

-- ---- Students ----
create or replace function bios101_live_get(p_session uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if bios101_session_email(p_session) is null then
    raise exception 'Your sign-in has ended. Please sign in again.';
  end if;
  if not bios101_live_on() then
    return jsonb_build_object('on', false);
  end if;
  return (select jsonb_build_object('on', true, 'slide', s.slide, 'v', d.id || '-' || extract(epoch from d.updated_at))
          from bios101_live_state s join bios101_live_decks d on d.id = s.deck_id where s.id = 1);
end;
$$;

-- The set that is live now (null when nothing is live).
create or replace function bios101_live_deck(p_session uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if bios101_session_email(p_session) is null then
    raise exception 'Your sign-in has ended. Please sign in again.';
  end if;
  if not bios101_live_on() then
    return null;
  end if;
  return (select jsonb_build_object('title', d.title, 'slides', d.slides, 'v', d.id || '-' || extract(epoch from d.updated_at))
          from bios101_live_state s join bios101_live_decks d on d.id = s.deck_id where s.id = 1);
end;
$$;

-- ---- Instructors (any instructor) ----
create or replace function bios101_live_admin(p_session uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not bios101_session_is_instructor(p_session) then
    raise exception 'Instructor only.';
  end if;
  return jsonb_build_object(
    'decks', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'title', title, 'slides', slides) order by title, id) from bios101_live_decks), '[]'::jsonb),
    'live', (select jsonb_build_object('deck', s.deck_id, 'slide', s.slide, 'mine', s.presenter = bios101_session_email(p_session),
                                       'name', coalesce((select t.display_name from bios101_students t where t.email = s.presenter), 'Another instructor'))
             from bios101_live_state s where s.id = 1 and bios101_live_on()));
end;
$$;

-- Add a set (p_id null) or change one.
create or replace function bios101_live_put(p_session uuid, p_id bigint, p_title text, p_slides jsonb)
returns bigint language plpgsql security definer set search_path = public as $$
declare
  v_id bigint := p_id;
begin
  if not bios101_session_is_instructor(p_session) then
    raise exception 'Instructor only.';
  end if;
  if coalesce(char_length(btrim(p_title)), 0) not between 1 and 120 then
    raise exception 'Give the slides a name (up to 120 letters).';
  end if;
  if p_slides is null or jsonb_typeof(p_slides) <> 'array' then
    raise exception 'A set needs 1 to 100 slides.';
  elsif jsonb_array_length(p_slides) not between 1 and 100 then
    raise exception 'A set needs 1 to 100 slides.';
  elsif char_length(p_slides::text) > 100000 then
    raise exception 'The slides are too long to save.';
  elsif exists (select 1 from jsonb_array_elements(p_slides) x
             where jsonb_typeof(x) <> 'object' or coalesce(btrim(x ->> 't'), '') = '' or coalesce(jsonb_typeof(x -> 'lines'), '') <> 'array'
                or (x ? 'img' and coalesce(x ->> 'img', '') !~ '^(https://|/101Labs/)')) then
    raise exception 'Each slide needs a title, and picture links start with https://';
  end if;
  if p_id is null then
    if (select count(*) from bios101_live_decks) >= 100 then
      raise exception 'There are already 100 sets. Delete an old one first.';
    end if;
    insert into bios101_live_decks (title, slides) values (btrim(p_title), p_slides) returning id into v_id;
  else
    update bios101_live_decks set title = btrim(p_title), slides = p_slides, updated_at = now() where id = p_id;
    if not found then
      raise exception 'Those slides are not here any more.';
    end if;
    update bios101_live_state set slide = least(slide, jsonb_array_length(p_slides) - 1) where id = 1 and deck_id = p_id;
  end if;
  return v_id;
end;
$$;

create or replace function bios101_live_delete(p_session uuid, p_id bigint)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not bios101_session_is_instructor(p_session) then
    raise exception 'Instructor only.';
  end if;
  if bios101_live_on() and exists (select 1 from bios101_live_state where id = 1 and deck_id = p_id) then
    raise exception 'These slides are live now. Stop them first.';
  end if;
  delete from bios101_live_decks where id = p_id;
end;
$$;

-- Go live (takes over from another instructor; the page asks first).
create or replace function bios101_live_start(p_session uuid, p_id bigint, p_slide int)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_n int;
begin
  if not bios101_session_is_instructor(p_session) then
    raise exception 'Instructor only.';
  end if;
  select jsonb_array_length(slides) into v_n from bios101_live_decks where id = p_id;
  if v_n is null then
    raise exception 'Those slides are not here any more.';
  end if;
  update bios101_live_state
     set deck_id = p_id, slide = greatest(0, least(coalesce(p_slide, 0), v_n - 1)), active = true, presenter = bios101_session_email(p_session), updated_at = now()
   where id = 1;
end;
$$;

create or replace function bios101_live_move(p_session uuid, p_slide int)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not bios101_session_is_instructor(p_session) then
    raise exception 'Instructor only.';
  end if;
  update bios101_live_state s
     set slide = p_slide, updated_at = now()
   where s.id = 1 and bios101_live_on() and s.presenter = bios101_session_email(p_session)
     and p_slide >= 0 and p_slide < (select jsonb_array_length(d.slides) from bios101_live_decks d where d.id = s.deck_id);
  if not found then
    raise exception 'Your slides are not live any more. Press Start to go live again.';
  end if;
end;
$$;

create or replace function bios101_live_stop(p_session uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not bios101_session_is_instructor(p_session) then
    raise exception 'Instructor only.';
  end if;
  update bios101_live_state set active = false, updated_at = now() where id = 1 and presenter = bios101_session_email(p_session);
end;
$$;

revoke execute on function bios101_live_get(uuid), bios101_live_deck(uuid), bios101_live_admin(uuid), bios101_live_put(uuid, bigint, text, jsonb),
  bios101_live_delete(uuid, bigint), bios101_live_start(uuid, bigint, int), bios101_live_move(uuid, int), bios101_live_stop(uuid) from public;
grant execute on function bios101_live_get(uuid), bios101_live_deck(uuid), bios101_live_admin(uuid), bios101_live_put(uuid, bigint, text, jsonb),
  bios101_live_delete(uuid, bigint), bios101_live_start(uuid, bigint, int), bios101_live_move(uuid, int), bios101_live_stop(uuid) to anon, authenticated;

commit;
