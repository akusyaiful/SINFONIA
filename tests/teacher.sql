-- Requires two teachers, two semesters and one assignment. All changes roll back.
begin;
set local role service_role;
do $test$
declare
  a public.teaching_assignments%rowtype;
  other uuid; other_term uuid; demo_class uuid; demo_assignment uuid; pupil uuid; mid uuid; workspace jsonb;
begin
  assert not has_function_privilege('authenticated','public.teacher_workspace(uuid,uuid,uuid)','execute');
  assert not has_function_privilege('anon','public.teacher_save_material(uuid,uuid,text,text,boolean,uuid)','execute');
  select * into strict a from public.teaching_assignments limit 1;
  select teacher_id into strict other from public.teaching_assignments where teacher_id<>a.teacher_id limit 1;
  select id into strict other_term from public.semesters where id<>a.semester_id and academic_year_id=
    (select academic_year_id from public.semesters where id=a.semester_id) limit 1;
  insert into public.classes(name,grade_level,academic_year_id)
    select gen_random_uuid()::text,1,academic_year_id from public.semesters where id=a.semester_id returning id into demo_class;
  insert into public.teaching_assignments(teacher_id,class_id,subject_id,semester_id)
    values(a.teacher_id,demo_class,a.subject_id,a.semester_id) returning id into demo_assignment;
  workspace:=public.teacher_workspace(a.teacher_id,a.semester_id,demo_class);
  assert jsonb_array_length(workspace->'classes')=1;
  assert workspace#>>'{classes,0,lessons,0,id}'=demo_assignment::text;
  assert public.teacher_workspace(a.teacher_id,null,null)->'roster'='[]'::jsonb;
  begin
    perform public.teacher_workspace(other,a.semester_id,demo_class);
    raise exception 'wrong teacher';
  exception when no_data_found then null; end;
  begin
    perform public.teacher_workspace(a.teacher_id,other_term,demo_class);
    raise exception 'wrong term';
  exception when no_data_found then null; end;
  begin
    perform public.teacher_save_material(other,demo_assignment,'Test','Test',true,null);
    raise exception 'foreign write';
  exception when no_data_found then null; end;
  mid:=public.teacher_save_material(a.teacher_id,demo_assignment,'Draf','Konten',false,null);
  assert exists(select from public.materials where id=mid and published_at is null);
  select cs.student_id into strict pupil from public.class_students cs join public.profiles p on p.id=cs.student_id where p.is_active and not p.must_change_password and cs.status='active' limit 1;
  assert not (public.student_materials(pupil) @> jsonb_build_array(jsonb_build_object('id',mid)));
  insert into public.class_students(student_id,class_id,status) values(pupil,demo_class,'active');
  assert not (public.student_materials(pupil) @> jsonb_build_array(jsonb_build_object('id',mid)));
  perform public.teacher_save_material(a.teacher_id,demo_assignment,'Revisi','Konten',true,mid);
  assert public.student_materials(pupil) @> jsonb_build_array(jsonb_build_object('id',mid,'title','Revisi'));
  update public.class_students set status='transferred' where student_id=pupil and class_id=demo_class;
  assert not (public.student_materials(pupil) @> jsonb_build_array(jsonb_build_object('id',mid)));
  mid:=public.teacher_save_material(a.teacher_id,demo_assignment,'Terbit','Konten',true,null);
  assert exists(select from public.materials where id=mid and published_at is not null);
  assert jsonb_array_length(public.teacher_workspace(a.teacher_id,a.semester_id,demo_class)#>'{classes,0,lessons,0,materials}')=2;
end;
$test$;
rollback;
