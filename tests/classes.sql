-- Controlled test using temporary class data in a transaction.
begin;
set local role service_role;
do $test$
declare
  data jsonb := public.admin_class_list();
  payload jsonb;
  cid uuid;
begin
  assert not has_function_privilege('authenticated','public.admin_manage_class(text,uuid,jsonb)','execute');
  assert not has_function_privilege('anon','public.admin_class_list()','execute');
  payload := jsonb_build_object('academic_year_id',data#>>'{years,0,id}','name',gen_random_uuid()::text,
    'grade_level',1,'homeroom_teacher_id',data#>>'{teachers,0,id}');
  cid := public.admin_manage_class('create',null,payload);
  begin
    perform public.admin_manage_class('create',null,payload);
    raise exception 'duplicate allowed';
  exception when unique_violation then null; end;
  begin
    perform public.admin_manage_class('edit',cid,payload||jsonb_build_object('homeroom_teacher_id',gen_random_uuid()));
    raise exception 'invalid teacher';
  exception when check_violation then null; end;
  perform public.admin_manage_class('edit',cid,payload||'{"grade_level":2,"homeroom_teacher_id":null}');
  assert exists(select from public.classes where id=cid and grade_level=2 and homeroom_teacher_id is null);
  insert into public.class_students(class_id,student_id,status)
    select cid,student_id,'transferred' from public.class_students limit 1;
  assert found;
  begin
    perform public.admin_manage_class('delete',cid,'{}');
    raise exception 'deleted history' using errcode='XX000';
  exception when sqlstate 'P0001' then null; end;
  delete from public.class_students where class_id=cid;
  perform public.admin_manage_class('delete',cid,'{}');
  assert not exists(select from public.classes where id=cid);
end;
$test$;
rollback;
