-- BIOS101: lab work that follows the student. Run after bios101-schema.sql. Safe to re-run; keeps existing rows.
--   One row per student per saved name (the name a lab page uses in the browser, such as lab1.runSheet).
--   version goes up by 1 on each save. A save says which version it started from (p_base, 0 = nothing saved yet).
--   If the account has moved on since then, nothing is written: the answer is saved=false with the account's copy,
--   and the page asks the student which one to keep.
--   value null = the student cleared that page.
-- Two tables. Lab work (bios101_work) can be seen by the instructor. Everything else (bios101_private), such as the study plan,
--   goes only to the student. A name is lab work only when it is on the list in bios101_work_shared. A new name is private until someone adds it there.
--   Test before every change here: test-plan-private.mjs.
begin;

create table if not exists bios101_work (
  email text not null,
  name text not null check (name ~ '^[A-Za-z0-9_.-]{1,80}$'),
  value text check (octet_length(value) <= 600000),
  version integer not null default 1,
  updated_at timestamptz not null default now(),
  primary key (email, name)
);
alter table bios101_work enable row level security;
revoke all on bios101_work from public, anon, authenticated;
grant all on bios101_work to service_role;

create or replace function bios101_work_shared(p_name text)
returns boolean language sql immutable set search_path = public as $$
  select coalesce(p_name ~ '^bios101\.mastery\.[A-Za-z0-9_.-]{1,60}$' or p_name = any (array[
    'lab1.runSheet', 'lab1.retrieval.v1', 'lab1.cellSizes.v1', 'lab1.study.v1', 'lab1.hydraSketch.v1', 'lab1.stepsDone', 'bios101.fieldDiameter.v1',
    'anabaenaSizingLab', 'cheekCellSizingLab', 'bios101.tableCoverslip.v1', 'uwp_metric_train_tracks', 'bio101_assessment_v1',
    'uwp_lab1_metacognition', 'metacognitionDiscoveryLab', 'bios101-find1-best', 'bios101-find1-best-p2', 'bios101.mcatStyle.v1',
    'bios101.prefixCheck.v1', 'lab1.oilVideo.v1', 'bios101.metricPath', 'bios101.onPaper.v1', 'bios101.scienceTerms.v1', 'bios101.pseudoscience.v1',
    'bios101.scienceDetective.v1', 'bios101.case-astrology.v1', 'bios101.case-emily.v1', 'bios101.case-crystals.v1', 'lab2.stepsDone',
    'lab2.selfCheck', 'lab2.cellDetective.v1', 'euk_postlab_v2', 'cellRowChallenge', 'cellCompareChallenge', 'lab2.eukCompare.v1',
    'lab2.eukRecall.v1', 'lab2.eukRQR.v1', 'lab2.introVideo.v1', 'lab2.plastids.v1', 'lab2.cilia.v1', 'lab2.flagella.v1', 'lab2.pseudopodia.v1',
    'lab2.onion.v1', 'lab2.carrot.v1', 'lab2.euglena.v1', 'lab2.sperm.v1', 'lab2.paramecium.v1', 'lab2.stentor.v1', 'lab2.cpce.v1',
    'lab2.neutrophil.v1', 'lab2.amoeba.v1', 'lab2.study.v1', 'lab3.stepsDone', 'carbs_lab_tracker_v2', 'lab3.water.v1', 'lab3.prelab.v1', 'lab3.glucose.v1',
    'lab3.fructose.v1', 'lab3.sucrose.v1', 'lab3.maltose.v1', 'lab3.iodine.v1', 'lab3.sunflower.v1', 'lab3.pear.v1', 'lab3.postlab.v1',
    'lab3.questions.v1', 'lab3.study.v1', 'proteins_ch4_goals_tracker', 'lab4.stepsDone', 'lipids_ch5_goals_tracker', 'lab5.stepsDone',
    'lab5.ditki.v1', 'lab5.adipose.v1', 'lab5.readFirst.v1', 'lab5.words.v1', 'lab5.equation.v1', 'lab5.membraneVideo.v1', 'lab5.diffusionVideo.v1',
    'lab5.osmosisVideo.v1', 'lab5.boundariesVideo.v1', 'lab5.solutionsVideo.v1', 'lab5.diffusion2Video.v1', 'lab5.dialysis.v1', 'lab5.comparison.v1',
    'lab5.cells.v1', 'lab5.fat.v1', 'lab5.glycerol.v1', 'lab5.fattyAcids.v1', 'lab5.fatModel.v1', 'lab5.phospholipid.v1', 'lab5.membrane.v1',
    'lab5.egg.v1', 'lab5.dye.v1', 'lab5.starch.v1', 'lab5.potato.v1', 'lab5.onion.v1', 'lab5.cellsEnd.v1', 'lab5.waterBalance.v1',
    'lab5.questions.v1', 'lab5.study.v1', 'lab4.peptide.v1', 'lab4.readFirst.v1', 'lab4.amino.v1', 'lab4.fold.v1', 'lab4.enzymes.v1',
    'lab4.models.v1', 'lab4.dipeptide.v1', 'lab4.polypeptide.v1', 'lab4.lipase.v1', 'lab4.tongue.v1', 'lab4.hemoglobin.v1', 'lab4.questions.v1',
    'lab4.build.v1', 'lab4.study.v1', 'photosynthesis_ch6_goals_tracker', 'mitosis_ch8_tracker', 'meiosis_ch9_tracker', 'genetics_ch10_tracker',
    'lipaseExperimentData', 'bios101.words.lab2', 'bios101.words.lab3', 'bios101.words.lab4', 'bios101.words.lab5', 'bios101.words.lab6',
    'lab6.stepsDone', 'lab6.opening.v1', 'lab6.readFirst.v1', 'lab6.paperStrip.v1', 'lab6.words.v1', 'lab6.leaf.v1', 'lab6.focal.v1',
    'lab6.journeys.v1', 'lab6.chromatography.v1', 'lab6.bands.v1', 'lab6.leafColor.v1', 'lab6.spectrophotometer.v1', 'lab6.absorption.v1',
    'lab6.leafModel.v1', 'lab6.lily.v1', 'lab6.rebuild.v1', 'lab6.newCase.v1', 'lab6.questions.v1', 'lab6.study.v1',
    'lab7.stepsDone', 'lab7.dna.v1', 'lab7.copyDna.v1', 'lab7.readFirst.v1', 'lab7.words.v1', 'lab7.focal.v1',
    'lab7.journeys.v1', 'lab7.makeKaryotype.v1', 'lab7.patients.v1', 'lab7.buildDna.v1', 'lab7.replication.v1', 'lab7.protein.v1',
    'lab7.mutation.v1', 'lab7.chromatin.v1', 'lab7.spinach.v1', 'lab7.dnaLength.v1', 'lab7.karyotypes.v1', 'lab7.nondisjunction.v1',
    'lab7.divide.v1', 'lab7.rebuild.v1', 'lab7.newCase.v1', 'lab7.questions.v1', 'lab7.study.v1', 'lab7.dnaNames.v1',
    'mitosis_ch8_goals_tracker', 'lab8.stepsDone', 'lab8.cell.v1', 'lab8.readFirst.v1', 'lab8.words.v1', 'lab8.focal.v1',
    'lab8.journeys.v1', 'lab8.cellCycle.v1', 'lab8.beads.v1', 'lab8.onion.v1', 'lab8.whitefish.v1', 'lab8.ascaris.v1',
    'lab8.squash.v1', 'lab8.rebuild.v1', 'lab8.newCase.v1', 'lab8.questions.v1', 'lab8.study.v1', 'lab8.cycLingo.v1',
    'lab9.stepsDone', 'lab9.meiosis.v1', 'lab9.readFirst.v1', 'lab9.words.v1', 'lab9.focal.v1', 'lab9.journeys.v1',
    'lab9.hydra.v1', 'lab9.lifeCycles.v1', 'lab9.stages.v1', 'lab9.variation.v1', 'lab9.testis.v1', 'lab9.anther.v1',
    'lab9.beads.v1', 'lab9.nondisjunction.v1', 'lab9.compare.v1', 'lab9.rebuild.v1', 'lab9.newCase.v1', 'lab9.questions.v1',
    'lab9.study.v1', 'lab10.stepsDone', 'lab10.genes.v1', 'lab10.readFirst.v1', 'lab10.words.v1', 'lab10.focal.v1',
    'lab10.journeys.v1', 'lab10.symbols.v1', 'lab10.monohybrid.v1', 'lab10.dihybrid.v1', 'lab10.corn.v1', 'lab10.snapdragon.v1',
    'lab10.bloodTypes.v1', 'lab10.babies.v1', 'lab10.colorBlindness.v1', 'lab10.pedigrees.v1', 'lab10.beadPerson.v1', 'lab10.rebuild.v1',
    'lab10.newCase.v1', 'lab10.questions.v1', 'lab10.study.v1', 'lab10.optional.v1', 'bios101.words.lab7', 'bios101.words.lab8',
    'bios101.words.lab9', 'bios101.words.lab10'
  ]), false);
$$;

-- Only bios101_work_load and bios101_work_save may name this table. No instructor function, report or server program reads it.
create table if not exists bios101_private (
  email text not null,
  name text not null check (name ~ '^[A-Za-z0-9_.-]{1,80}$'),
  value text check (octet_length(value) <= 600000),
  version integer not null default 1,
  updated_at timestamptz not null default now(),
  primary key (email, name)
);
alter table bios101_private enable row level security;
revoke all on bios101_private from public, anon, authenticated, service_role;
-- Private records saved before this table existed: copied once. The old copies stay in bios101_work, where nothing reads them.
lock table bios101_work in share row exclusive mode;
insert into bios101_private (email, name, value, version, updated_at)
  select w.email, w.name, w.value, w.version, w.updated_at from bios101_work w where not bios101_work_shared(w.name)
  on conflict (email, name) do nothing;

-- All saved work of the signed-in student. With p_names, only those names carry their value (less to download).
create or replace function bios101_work_load(p_session uuid, p_names text[] default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_email text := bios101_session_email(p_session);
begin
  if v_email is null then
    raise exception 'Your sign-in has ended. Please sign in again.';
  end if;
  return coalesce((
    select jsonb_agg(case when p_names is null or w.name = any (p_names)
        then jsonb_build_object('name', w.name, 'version', w.version, 'updated_at', w.updated_at, 'value', w.value)
        else jsonb_build_object('name', w.name, 'version', w.version, 'updated_at', w.updated_at) end order by w.name)
    from (select a.name, a.version, a.updated_at, a.value from bios101_work a where a.email = v_email and bios101_work_shared(a.name)
          union all
          select p.name, p.version, p.updated_at, p.value from bios101_private p where p.email = v_email) w), '[]'::jsonb);
end;
$$;

create or replace function bios101_work_save(p_session uuid, p_name text, p_value text, p_base integer)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_email text := bios101_session_email(p_session);
  v_shared boolean := bios101_work_shared(p_name);
  v_row bios101_work;   -- both tables have the same columns
begin
  if v_email is null then
    raise exception 'Your sign-in has ended. Please sign in again.';
  end if;
  if p_name is null or p_name !~ '^[A-Za-z0-9_.-]{1,80}$' then
    raise exception 'That page name cannot be saved.';
  end if;
  if octet_length(p_value) > 600000 then
    raise exception 'This page has too much work to save to your account.';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('bios101_work:' || v_email, 0));   -- one save at a time per student
  if v_shared then
    select * into v_row from bios101_work w where w.email = v_email and w.name = p_name;
  else
    select * into v_row from bios101_private w where w.email = v_email and w.name = p_name;
  end if;
  if coalesce(v_row.version, 0) is distinct from coalesce(p_base, 0) then
    return jsonb_build_object('saved', false, 'name', p_name, 'version', coalesce(v_row.version, 0),
                              'updated_at', v_row.updated_at, 'value', v_row.value);
  end if;
  if (select count(*) >= 500 or coalesce(sum(octet_length(w.value)), 0) + coalesce(octet_length(p_value), 0) > 6000000
      from (select a.name, a.value from bios101_work a where a.email = v_email and bios101_work_shared(a.name)
            union all
            select p.name, p.value from bios101_private p where p.email = v_email) w where w.name <> p_name) then
    raise exception 'Your account is full. Ask your instructor for help.';
  end if;
  if v_shared then
    insert into bios101_work as w (email, name, value) values (v_email, p_name, p_value)
    on conflict (email, name) do update set value = excluded.value, version = w.version + 1, updated_at = now()
    returning * into v_row;
  else
    insert into bios101_private as w (email, name, value) values (v_email, p_name, p_value)
    on conflict (email, name) do update set value = excluded.value, version = w.version + 1, updated_at = now()
    returning * into v_row;
  end if;
  return jsonb_build_object('saved', true, 'name', p_name, 'version', v_row.version, 'updated_at', v_row.updated_at);
end;
$$;

-- One student's lab work (never the private names), for other database functions only (the instructor's "View as student").
create or replace function bios101_work_of(p_email text)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('name', w.name, 'version', w.version, 'updated_at', w.updated_at, 'value', w.value) order by w.name), '[]'::jsonb)
  from bios101_work w where w.email = lower(trim(p_email)) and bios101_work_shared(w.name);
$$;

revoke execute on function bios101_work_load(uuid, text[]), bios101_work_save(uuid, text, text, integer), bios101_work_of(text), bios101_work_shared(text) from public, anon, authenticated;
grant execute on function bios101_work_load(uuid, text[]), bios101_work_save(uuid, text, text, integer) to anon, authenticated;
grant execute on function bios101_work_of(text) to service_role;

commit;
