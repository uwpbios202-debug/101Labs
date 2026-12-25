-- BIOS101: saved pages per student, 100 to 500 (Stephen approved 12/24/2026). Changes one number in one function. No saved work is touched.
do $do$
declare d text := pg_get_functiondef('public.bios101_work_save(uuid,text,text,integer)'::regprocedure);
begin
  if position('count(*) >= 500 or' in d) > 0 then raise notice 'Already 500.'; return; end if;
  if (length(d) - length(replace(d, 'count(*) >= 100 or', ''))) / length('count(*) >= 100 or') <> 1 then
    raise exception 'The live function is not the one we expect. Nothing was changed.';
  end if;
  execute replace(d, 'count(*) >= 100 or', 'count(*) >= 500 or');
end $do$;
select case when position('count(*) >= 500 or' in pg_get_functiondef('public.bios101_work_save(uuid,text,text,integer)'::regprocedure)) > 0
  then 'OK: the limit is 500' else 'NOT changed' end as result;
