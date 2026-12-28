-- Requires one existing teaching assignment. All writes are temporary.
begin;
set local role service_role;
do $test$
declare
  sid uuid;
  assignment uuid;
  label text := 'Demo ' || gen_random_uuid()::text;
begin
  assert not has_function_privilege('anon','public.admin_subject_list()','execute');
  assert not has_function_privilege('authenticated','public.admin_delete_subject(uuid)','execute');
  insert into public.subjects(name) values(label) returning id into sid;
  begin
    insert into public.subjects(name) values(upper(replace(label,' ','   ')));
    raise exception 'duplicate accepted';
  exception when unique_violation then null; end;
  update public.subjects set description='Contoh' where id=sid;
  assert public.admin_subject_list() @> jsonb_build_array(jsonb_build_object('id',sid,'description','Contoh','assignments',0));
  insert into public.teaching_assignments(class_id,teacher_id,semester_id,subject_id)
    select class_id,teacher_id,semester_id,sid from public.teaching_assignments limit 1 returning id into assignment;
  assert assignment is not null;
  assert public.admin_subject_list() @> jsonb_build_array(jsonb_build_object('id',sid,'teachers',1,'classes',1,'assignments',1));
  begin
    perform public.admin_delete_subject(sid);
    raise exception 'assigned subject deleted' using errcode='XX000';
  exception when sqlstate 'P0001' then null; end;
  delete from public.teaching_assignments where id=assignment;
  perform public.admin_delete_subject(sid);
  assert not exists(select from public.subjects where id=sid);
  begin
    perform public.admin_delete_subject(sid);
    raise exception 'missing subject accepted';
  exception when no_data_found then null; end;
end;
$test$;
rollback;
