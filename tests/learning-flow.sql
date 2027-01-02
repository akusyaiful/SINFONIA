-- Run as one transaction with an active semester and at least one linked family.
begin;
set local role service_role;
set local plpgsql.check_asserts = on;
do $test$
declare
  today date:=(now() at time zone 'Asia/Jakarta')::date;
  guardian uuid; pupil uuid; teacher uuid; cls uuid; term uuid; subject uuid;
  lesson uuid; material uuid; task uuid; answer uuid; input jsonb; sheet jsonb;
  entries jsonb; report jsonb; session_id uuid;
begin
  select l.parent_id,l.student_id,c.id,s.id into strict guardian,pupil,cls,term
    from public.parent_student l join public.profiles g on g.id=l.parent_id
    join public.profiles p on p.id=l.student_id join public.class_students cs on cs.student_id=p.id
    join public.classes c on c.id=cs.class_id join public.academic_years y on y.id=c.academic_year_id
    join public.semesters s on s.academic_year_id=y.id
    where g.is_active and p.is_active and not g.must_change_password and not p.must_change_password
      and cs.status='active' and cs.enrolled_at<=today and y.is_active and today between s.start_date and s.end_date
    limit 1;
  select p.id into strict teacher from public.profiles p join public.user_roles r on r.user_id=p.id
    where r.role='teacher' and p.is_active and not p.must_change_password limit 1;
  insert into public.subjects(name) values(gen_random_uuid()::text) returning id into subject;
  input:=jsonb_build_object('teacher_id',teacher,'subject_id',subject,'class_id',cls,'semester_id',term);
  lesson:=public.admin_manage_teaching('create',null,input);
  assert public.teacher_workspace(teacher,null,cls)->'classes' @>
    jsonb_build_array(jsonb_build_object('lessons',jsonb_build_array(jsonb_build_object('id',lesson))));
  sheet:=public.teacher_attendance(teacher,lesson,today);
  select jsonb_agg(jsonb_build_object('id',x->>'id','status','present','notes','')) into entries
    from jsonb_array_elements(sheet->'rows') x;
  perform public.teacher_attendance(teacher,lesson,today,0,entries);
  select id into strict session_id from public.attendance_sessions where subject_id=subject;
  assert position(session_id::text in public.student_attendance(pupil)::text)>0;
  assert position(session_id::text in (public.parent_dashboard(guardian,pupil)->'attendance')::text)>0;
  begin
    perform public.admin_manage_teaching('delete',lesson,'{}');
    raise exception 'attendance-only assignment deleted' using errcode='XX000';
  exception when sqlstate 'P0001' then null; end;
  begin
    perform public.admin_manage_teaching('edit',lesson,input);
    raise exception 'attendance-only assignment editable' using errcode='XX000';
  exception when sqlstate 'P0001' then null; end;
  assert public.teaching_usage(lesson)=array['presensi'];
  material:=public.teacher_save_material(teacher,lesson,'Materi','Isi',true,null);
  assert position(material::text in public.student_materials(pupil)::text)>0;
  task:=public.manage_task(teacher,true,'publish',lesson,'Isi','Latihan',now()+interval '1 day',80);
  assert position(task::text in public.learning_tasks(pupil,false)::text)>0;
  answer:=public.manage_task(pupil,false,'draft',task,'private-answer');
  assert position(answer::text in public.learning_tasks(teacher,true,term)::text)=0;
  assert answer=public.manage_task(pupil,false,'submit',task,'private-answer');
  assert position(answer::text in public.learning_tasks(teacher,true,term)::text)>0;
  perform public.manage_task(teacher,true,'grade',answer,'Bagus',null,null,60);
  report:=public.parent_dashboard(guardian,pupil);
  assert report->'tasks' @> jsonb_build_array(jsonb_build_object('id',task,'status','graded'));
  assert report->'grades'=public.grade_recap(pupil,false);
  assert position(answer::text in (report->'grades')::text)>0;
  assert position(answer::text in public.grade_recap(teacher,true,lesson)::text)>0;
  assert position('private-answer' in report::text)=0;
end;
$test$;
rollback;
