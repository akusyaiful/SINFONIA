-- Exercise class changes using temporary years, then discard everything.
begin;
set local role service_role;
do $test$
declare
  a uuid; b uuid; s uuid; yr uuid; other uuid; prev_count int;
begin
  select p.id into strict s from public.profiles p join public.user_roles r on p.id=r.user_id
    where p.is_active and r.role='student' limit 1;
  select count(*) into prev_count from public.class_students where student_id=s and status='active';
  insert into public.academic_years(name,start_date,end_date,is_active)
    values('2094/2095','2094-07-01','2095-06-30',false) returning id into yr;
  insert into public.classes(name,grade_level,academic_year_id) values('A',1,yr) returning id into a;
  insert into public.classes(name,grade_level,academic_year_id) values('B',1,yr) returning id into b;
  select id into other from public.classes where academic_year_id<>yr limit 1;
  assert not has_function_privilege('authenticated','public.admin_place_student(uuid,uuid,jsonb)','execute');
  assert not has_table_privilege('anon','public.class_membership_events','select');
  assert public.admin_class_members(a)->'available' @> jsonb_build_array(jsonb_build_object('id',s));
  perform public.admin_place_student(s,a,'{"operation":"assign","student_number":"001"}');
  assert not (public.admin_class_members(b)->'available' @> jsonb_build_array(jsonb_build_object('id',s)));
  begin
    perform public.admin_place_student(s,b,'{"operation":"assign"}');
    raise exception 'duplicate assignment' using errcode='XX000';
  exception when sqlstate 'P0001' then null; end;
  begin
    perform public.admin_place_student(s,other,jsonb_build_object('operation','transfer','source_id',a));
    raise exception 'year mismatch' using errcode='XX000';
  exception when sqlstate 'P0001' then null; end;
  perform public.admin_place_student(s,b,jsonb_build_object('operation','transfer','source_id',a));
  assert exists(select from public.class_students where student_id=s and class_id=b and student_number='001' and status='active');
  assert exists(select from public.class_students where student_id=s and class_id=a and status='transferred');
  perform public.admin_place_student(s,a,jsonb_build_object('operation','transfer','source_id',b));
  assert (select count(*) from public.class_membership_events where student_id=s and class_id=a)=2;
  perform public.admin_place_student(s,a,'{"operation":"profile","student_number":"002"}');
  assert (select count(*) from public.class_students where student_id=s and status='active')=prev_count+1;
  assert public.admin_student_history(s) @> '[{"name":"A","status":"active","year":"2094/2095"}]';
end;
$test$;
rollback;
