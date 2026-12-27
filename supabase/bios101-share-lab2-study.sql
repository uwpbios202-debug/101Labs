-- BIOS101: the instructor sees the Lab 2 Study page like the Study pages of the other labs.
-- Stephen approved it on 12/27/2026. It adds one name to the list in bios101_work_shared and changes nothing else. Running it twice does no harm.
-- It stops, and changes nothing, when the live function is not the expected one or when a student already has private work under this name.
begin;
do $do$
declare d text := pg_get_functiondef('public.bios101_work_shared(text)'::regprocedure);
begin
  if position('''lab2.study.v1''' in d) > 0 then raise notice 'The list already has it.'; return; end if;
  if (length(d) - length(replace(d, ']), false)', ''))) / length(']), false)') <> 1 then
    raise exception 'The live list function is not the one we expect. Nothing was changed.';
  end if;
  if exists (select 1 from bios101_private where name = 'lab2.study.v1') then
    raise exception 'Private work exists under this name. Nothing was changed.';
  end if;
  execute replace(d, ']), false)', ', ''lab2.study.v1'']), false)');
end $do$;
select bios101_work_shared('lab2.study.v1') as lab2_study_is_shared,
       bios101_work_shared('lab1.study.v1') and bios101_work_shared('lab3.glucose.v1') and bios101_work_shared('lab10.study.v1') as others_still_shared,
       bios101_work_shared('bios101.studyPlan.v1') as study_plan_must_be_false,
       (select count(*) from bios101_private where name = 'lab2.study.v1') as private_rows;
commit;
