-- Run in a test database containing one active year. No changes persist.
begin;
set local role service_role;
do $test$
declare
  y uuid; sid uuid; active_id uuid;
  d jsonb := '{"name":"2097/2098","start_date":"2097-07-01","end_date":"2098-06-30","ganjil_start":"2097-07-01","ganjil_end":"2097-12-31","genap_start":"2098-01-01","genap_end":"2098-06-30"}';
begin
  select id into strict active_id from public.academic_years where is_active;
  y:=public.manage_academic_year('create',null,d);
  select id into strict sid from public.semesters where academic_year_id=y and name='ganjil';
  perform public.manage_academic_year('edit',y,d||'{"ganjil_end":"2097-12-30"}');
  assert exists(select from public.semesters where id=sid and end_date='2097-12-30');
  begin perform public.manage_academic_year('create',null,d); raise exception 'duplicate'; exception when exclusion_violation then null; end;
  begin perform public.manage_academic_year('edit',y,d||'{"genap_start":"2097-12-31"}'); raise exception 'dates'; exception when check_violation then null; end;
  perform public.manage_academic_year('activate',y,'{}');
  assert (select count(*)=1 and bool_and(id=y) from public.academic_years where is_active);
  begin perform public.manage_academic_year('delete',y,'{}'); raise exception 'deletion' using errcode='XX000'; exception when sqlstate 'P0001' then null; end;
  perform public.manage_academic_year('activate',active_id,'{}');
  perform public.manage_academic_year('delete',y,'{}');
  assert not exists(select from public.semesters where academic_year_id=y);
  assert not has_function_privilege('authenticated','public.manage_academic_year(text,uuid,jsonb)','execute');
end;
$test$;
rollback;
