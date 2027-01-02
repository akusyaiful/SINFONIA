begin;
set local role service_role;
do $test$
declare
 guardian uuid; other uuid; child uuid; sibling uuid; report jsonb; lesson public.teaching_assignments%rowtype; tid uuid; bid uuid;
begin
 assert not has_function_privilege('authenticated','public.parent_dashboard(uuid,uuid)','execute');
 assert not has_function_privilege('anon','public.parent_dashboard(uuid,uuid)','execute');
 select user_id into strict guardian from public.user_roles where role='parent' limit 1;
 select user_id into strict other from public.user_roles where role='parent' and user_id<>guardian limit 1;
 select cs.student_id into strict child from public.class_students cs join public.profiles p on p.id=cs.student_id
 join public.teaching_assignments a on a.class_id=cs.class_id where cs.status='active' and p.is_active and not p.must_change_password limit 1;
 select user_id into strict sibling from public.user_roles where role='student' and user_id<>child limit 1;
 update public.profiles set is_active=true,must_change_password=false where id in (guardian,other,sibling);
 delete from public.parent_student where parent_id in (guardian,other);
 assert public.parent_dashboard(guardian)->'children'='[]'::jsonb;
 insert into public.parent_student(parent_id,student_id,relationship) values(guardian,child,'Ayah'),(guardian,sibling,'Ayah'),(other,sibling,'Ibu');
 begin perform public.parent_dashboard(other,child); raise exception 'foreign child'; exception when no_data_found then null; end;
 begin perform public.parent_dashboard(child); raise exception 'wrong role'; exception when insufficient_privilege then null; end;
 select a.* into strict lesson from public.teaching_assignments a join public.class_students cs on cs.class_id=a.class_id
 where cs.student_id=child and cs.status='active' limit 1;
 tid:=public.manage_task(lesson.teacher_id,true,'publish',lesson.id,'Isi','Latihan',now()+interval '1 day',80);
 bid:=public.manage_task(child,false,'draft',tid,'private-text-713');
 report:=public.parent_dashboard(guardian,child);
 assert jsonb_array_length(report->'children')=2;
 assert report->'tasks' @> jsonb_build_array(jsonb_build_object('id',tid,'status','pending'));
 assert position('private-text-713' in report::text)=0;
 perform public.manage_task(child,false,'submit',tid,'private-text-713');
 perform public.manage_task(lesson.teacher_id,true,'grade',bid,'Bagus',null,null,60);
 report:=public.parent_dashboard(guardian,child);
 assert position('private-text-713' in report::text)=0;
 assert position(bid::text in (report->'grades')::text)>0;
 assert position(bid::text in public.parent_dashboard(guardian,sibling)::text)=0;
 delete from public.parent_student where parent_id=guardian and student_id=child;
 begin perform public.parent_dashboard(guardian,child); raise exception 'revoked'; exception when no_data_found then null; end;
end;
$test$;
rollback;
