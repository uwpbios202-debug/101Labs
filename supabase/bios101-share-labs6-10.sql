-- BIOS101: the instructor sees Labs 6 to 10 like Labs 1 to 5, and the limit of saved items per student is 500.
-- Stephen approved both on 12/25/2026. Paste all of this into the SQL editor of project bios101 and click Run.
-- It changes two numbers/lists inside existing functions and moves the Lab 6 to 10 work already saved. Running it twice does no harm.
begin;
lock table bios101_work, bios101_private in share row exclusive mode;

create temp table add_names (name text primary key) on commit drop;
insert into add_names select unnest(array[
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
]);

do $do$
declare d text := pg_get_functiondef('public.bios101_work_shared(text)'::regprocedure); extra text;
begin
  select string_agg(quote_literal(a.name), ', ' order by a.name) into extra from add_names a where position(quote_literal(a.name) in d) = 0;
  if extra is null then raise notice 'The list already has them.'; return; end if;
  if (length(d) - length(replace(d, ']), false)', ''))) / length(']), false)') <> 1 then
    raise exception 'The live list function is not the one we expect. Nothing was changed.';
  end if;
  execute replace(d, ']), false)', ', ' || extra || ']), false)');
end $do$;

-- Work already saved under these names sits in the private table. Move it, newest copy wins.
insert into bios101_work as w (email, name, value, version, updated_at)
  select p.email, p.name, p.value, p.version, p.updated_at from bios101_private p where p.name in (select name from add_names)
  on conflict (email, name) do update set value = excluded.value, version = excluded.version, updated_at = excluded.updated_at;
delete from bios101_private p where p.name in (select name from add_names)
  and exists (select 1 from bios101_work w where w.email = p.email and w.name = p.name and w.version = p.version and w.value is not distinct from p.value);

do $do$
declare d text := pg_get_functiondef('public.bios101_work_save(uuid,text,text,integer)'::regprocedure);
begin
  if position('count(*) >= 500 or' in d) > 0 then return; end if;
  if (length(d) - length(replace(d, 'count(*) >= 100 or', ''))) / length('count(*) >= 100 or') <> 1 then
    raise exception 'The live save function is not the one we expect. Nothing was changed.';
  end if;
  execute replace(d, 'count(*) >= 100 or', 'count(*) >= 500 or');
end $do$;

select (select count(*) from add_names where not bios101_work_shared(name)) as names_still_hidden,
       (select count(*) from bios101_private where name in (select name from add_names)) as rows_not_moved,
       (select count(*) from bios101_work where name in (select name from add_names)) as rows_the_instructor_now_sees,
       position('count(*) >= 500 or' in pg_get_functiondef('public.bios101_work_save(uuid,text,text,integer)'::regprocedure)) > 0 as limit_is_500;
commit;
