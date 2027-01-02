begin;
set local role service_role;
do $test$
declare
 a public.teaching_assignments%rowtype;
 pupil uuid; peer uuid; other uuid; tid uuid; bid uuid; deadline timestamptz:=now()+interval '1 day';
begin
 assert not has_function_privilege('authenticated','public.learning_tasks(uuid,boolean,uuid)','execute');
 assert not has_function_privilege('anon','public.manage_task(uuid,boolean,text,uuid,text,text,timestamptz,numeric)','execute');
 select * into strict a from public.teaching_assignments x where (select count(*) from public.class_students cs
 join public.profiles p on p.id=cs.student_id where cs.class_id=x.class_id and cs.status='active' and p.is_active and not p.must_change_password)>=2 limit 1;
 select teacher_id into strict other from public.teaching_assignments where teacher_id<>a.teacher_id limit 1;
 select cs.student_id into strict pupil from public.class_students cs join public.profiles p on p.id=cs.student_id
 where cs.class_id=a.class_id and cs.status='active' and p.is_active and not p.must_change_password limit 1;
 select cs.student_id into strict peer from public.class_students cs join public.profiles p on p.id=cs.student_id
 where cs.class_id=a.class_id and cs.status='active' and p.is_active and not p.must_change_password and cs.student_id<>pupil limit 1;
 tid:=public.manage_task(a.teacher_id,true,'create',a.id,'Petunjuk','Judul',deadline,80);
 assert not public.learning_tasks(pupil,false) @> jsonb_build_array(jsonb_build_object('id',tid));
 begin perform public.manage_task(pupil,false,'submit',tid,'Tes'); raise exception 'unpublished'; exception when no_data_found then null; end;
 begin perform public.manage_task(other,true,'release',tid,'Tes','Tes',deadline,80); raise exception 'other teacher'; exception when no_data_found then null; end;
 perform public.manage_task(a.teacher_id,true,'release',tid,'Petunjuk','Judul',deadline,80);
 bid:=public.manage_task(pupil,false,'draft',tid,'rahasia');
 assert public.learning_tasks(a.teacher_id,true,a.semester_id) @> jsonb_build_array(jsonb_build_object('id',tid,'answers','[]'::jsonb));
 assert position(bid::text in public.learning_tasks(a.teacher_id,true,a.semester_id)::text)=0;
 assert position(bid::text in public.learning_tasks(pupil,false)::text)>0;
 assert bid=public.manage_task(pupil,false,'submit',tid,'Jawaban');
 assert position(bid::text in public.learning_tasks(peer,false)::text)=0;
 assert position(bid::text in public.learning_tasks(a.teacher_id,true,a.semester_id)::text)>0;
 begin perform public.manage_task(pupil,false,'draft',tid,'Tes'); raise check_violation; exception when raise_exception then null; end;
 begin perform public.manage_task(other,true,'grade',bid,'Tes',null,null,30); raise exception 'other grader'; exception when no_data_found then null; end;
 begin perform public.manage_task(a.teacher_id,true,'grade',bid,'Tes',null,null,81); raise exception 'overflow'; exception when invalid_parameter_value then null; end;
 perform public.manage_task(a.teacher_id,true,'grade',bid,'Bagus',null,null,75);
 assert position('Bagus' in public.learning_tasks(pupil,false)::text)>0;
 update public.assignments set due_at=now()-interval '1 minute' where id=tid;
 begin perform public.manage_task(peer,false,'submit',tid,'Tes'); raise check_violation; exception when raise_exception then null; end;
 update public.class_students set status='transferred' where student_id=peer and class_id=a.class_id;
 begin perform public.manage_task(peer,false,'submit',tid,'Tes'); raise exception 'transferred'; exception when no_data_found then null; end;
end;
$test$;
rollback;
