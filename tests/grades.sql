begin;
set local role service_role;
do $test$
declare
 a public.teaching_assignments%rowtype;
 pupil uuid; peer uuid; other uuid; recap jsonb; tid uuid; bid uuid; deadline timestamptz:=now()+interval '1 day';
begin
 select * into strict a from public.teaching_assignments x where (select count(*) from public.class_students cs
 join public.profiles p on p.id=cs.student_id where cs.class_id=x.class_id and cs.status='active' and p.is_active and not p.must_change_password)>=2 limit 1;
 select teacher_id into strict other from public.teaching_assignments where teacher_id<>a.teacher_id limit 1;
 select cs.student_id into strict pupil from public.class_students cs join public.profiles p on p.id=cs.student_id
 where cs.class_id=a.class_id and cs.status='active' and p.is_active and not p.must_change_password limit 1;
 select cs.student_id into strict peer from public.class_students cs join public.profiles p on p.id=cs.student_id
 where cs.class_id=a.class_id and cs.status='active' and p.is_active and not p.must_change_password and cs.student_id<>pupil limit 1;
 assert not has_function_privilege('anon','public.grade_recap(uuid,boolean,uuid)','execute');
 assert not has_function_privilege('authenticated','public.grade_recap(uuid,boolean,uuid)','execute');
 begin perform public.grade_recap(other,true,a.id); raise exception 'wrong teacher'; exception when no_data_found then null; end;
 begin perform public.grade_recap(pupil,true,a.id); raise exception 'wrong role'; exception when insufficient_privilege then null; end;
 tid:=public.manage_task(a.teacher_id,true,'publish',a.id,'Isi','Latihan',deadline,80);
 bid:=public.manage_task(pupil,false,'submit',tid,'Tes');
 assert position(bid::text in public.grade_recap(pupil,false)::text)=0;
 perform public.manage_task(a.teacher_id,true,'grade',bid,'Komentar untuk siswa',null,null,60);
 insert into public.grades(student_id,teaching_assignment_id,semester_id,assessment_type,assessment_name,score,max_score)
 values(pupil,a.id,a.semester_id,'quiz','quiz-test-113',0,50),
       (pupil,a.id,a.semester_id,'assignment','duplicate-test-113',60,80);
 recap:=public.grade_recap(pupil,false);
 assert recap->'groups' @> jsonb_build_array(jsonb_build_object('id',a.id,'items',
   jsonb_build_array(jsonb_build_object('id',bid,'score',60,'max',80),jsonb_build_object('title','quiz-test-113','score',0))));
 assert position('duplicate-test-113' in recap::text)=0;
 assert position(bid::text in public.grade_recap(peer,false)::text)=0;
 assert position('quiz-test-113' in public.grade_recap(peer,false)::text)=0;
 assert public.grade_recap(a.teacher_id,true,a.id)->'groups' @> jsonb_build_array(jsonb_build_object('id',pupil,
   'items',jsonb_build_array(jsonb_build_object('id',bid,'feedback','Komentar untuk siswa'))));
 update public.class_students set status='transferred' where student_id=pupil and class_id=a.class_id;
 assert position(bid::text in public.grade_recap(a.teacher_id,true,a.id)::text)=0;
end;
$test$;
rollback;
