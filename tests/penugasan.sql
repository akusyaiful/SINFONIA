-- Temporary fixtures rely on at least one current teaching assignment.
begin;
set local role service_role;
do $test$
declare
  src public.teaching_assignments%rowtype;
  subj uuid; a uuid; fixture uuid; other_year uuid; other_class uuid;
  input jsonb;
begin
  assert not has_function_privilege('authenticated','public.admin_manage_teaching(text,uuid,jsonb)','execute');
  assert not has_function_privilege('anon','public.admin_teaching_list()','execute');
  select t.* into strict src from public.teaching_assignments t join public.profiles p on p.id=t.teacher_id
    where p.is_active limit 1;
  insert into public.subjects(name) values(gen_random_uuid()::text) returning id into subj;
  input:=jsonb_build_object('subject_id',subj,'teacher_id',src.teacher_id,'semester_id',src.semester_id,'class_id',src.class_id);
  a:=public.admin_manage_teaching('create',null,input);
  assert public.admin_teaching_list()->'items' @> jsonb_build_array(jsonb_build_object('id',a,'usage','[]'::jsonb));
  begin
    perform public.admin_manage_teaching('create',null,input);
    raise exception 'duplicate accepted';
  exception when unique_violation then null; end;
  begin
    perform public.admin_manage_teaching('edit',a,input||jsonb_build_object('teacher_id',gen_random_uuid()));
    raise exception 'invalid teacher';
  exception when check_violation then null; end;
  insert into public.academic_years(name,start_date,end_date,is_active)
    values('2096/2097','2096-07-01','2097-06-30',false) returning id into other_year;
  insert into public.classes(name,grade_level,academic_year_id) values('Test',1,other_year) returning id into other_class;
  begin
    perform public.admin_manage_teaching('edit',a,input||jsonb_build_object('class_id',other_class));
    raise exception 'different school year accepted';
  exception when invalid_parameter_value then null; end;
  insert into public.subjects(name) values(gen_random_uuid()::text) returning id into subj;
  perform public.admin_manage_teaching('edit',a,input||jsonb_build_object('subject_id',subj));
  assert exists(select from public.teaching_assignments where id=a and subject_id=subj);
  insert into public.materials(teaching_assignment_id,title) values(a,'Demo') returning id into fixture;
  assert 'materi'=any(public.teaching_usage(a));
  begin
    perform public.admin_manage_teaching('delete',a,'{}');
    raise exception 'unsafe delete' using errcode='XX000';
  exception when sqlstate 'P0001' then null; end;
  begin
    perform public.admin_manage_teaching('edit',a,input);
    raise exception 'unsafe edit' using errcode='XX000';
  exception when sqlstate 'P0001' then null; end;
  delete from public.materials where id=fixture;
  perform public.admin_manage_teaching('delete',a,'{}');
  assert not exists(select from public.teaching_assignments where id=a);
end;
$test$;
rollback;
