begin;
set local role service_role;
do $test$
declare
  a public.teaching_assignments%rowtype; other uuid; pupil uuid; peer uuid;
  day date; sheet jsonb; entries jsonb; sid uuid;
begin
  assert not has_function_privilege('anon','public.student_attendance(uuid)','execute');
  assert not has_function_privilege('authenticated','public.teacher_attendance(uuid,uuid,date,integer,jsonb)','execute');
  select x.* into strict a from public.teaching_assignments x join public.semesters s on s.id=x.semester_id
    join public.academic_years y on y.id=s.academic_year_id and y.is_active
    where s.start_date<=(now() at time zone 'Asia/Jakarta')::date and
    (select count(*) from public.class_students cs join public.profiles p on p.id=cs.student_id
      where cs.class_id=x.class_id and cs.status='active' and p.is_active and not p.must_change_password and cs.enrolled_at<=s.end_date)>=2
    and not exists(select from public.attendance_sessions t where t.class_id=x.class_id and t.subject_id=x.subject_id
      and t.attendance_date=least(s.end_date,(now() at time zone 'Asia/Jakarta')::date)) limit 1;
  select teacher_id into strict other from public.teaching_assignments where teacher_id<>a.teacher_id limit 1;
  begin perform public.teacher_attendance(other,a.id); raise exception 'wrong teacher'; exception when no_data_found then null; end;
  sheet:=public.teacher_attendance(a.teacher_id,a.id);
  day:=(sheet->>'date')::date;
  assert sheet->>'revision'='0';
  begin perform public.teacher_attendance(a.teacher_id,a.id,day+1); raise exception 'bad date'; exception when invalid_parameter_value then null; end;
  select jsonb_agg(x||'{"status":"present"}'::jsonb) into entries from jsonb_array_elements(sheet->'rows') x;
  select id into strict pupil from public.profiles where not must_change_password and id in
    (select (x->>'id')::uuid from jsonb_array_elements(entries) x) limit 1;
  select (x->>'id')::uuid into strict peer from jsonb_array_elements(entries) x where (x->>'id')::uuid<>pupil limit 1;
  begin perform public.teacher_attendance(a.teacher_id,a.id,day,0,entries-0); raise exception 'partial'; exception when invalid_parameter_value then null; end;
  begin perform public.teacher_attendance(a.teacher_id,a.id,day,0,jsonb_set(entries,'{0,id}',to_jsonb(other))); raise exception 'foreign'; exception when invalid_parameter_value then null; end;
  sheet:=public.teacher_attendance(a.teacher_id,a.id,day,0,entries);
  assert sheet->>'revision'='1';
  begin perform public.teacher_attendance(a.teacher_id,a.id,day,0,entries); raise check_violation; exception when raise_exception then null; end;
  select jsonb_agg(case when x->>'id'=pupil::text then x||'{"status":"sick","notes":"private-test-751"}'::jsonb else x end)
    into entries from jsonb_array_elements(entries) x;
  sheet:=public.teacher_attendance(a.teacher_id,a.id,day,1,entries);
  assert sheet->>'revision'='2';
  select id into strict sid from public.attendance_sessions where class_id=a.class_id and subject_id=a.subject_id and attendance_date=day;
  assert (select count(*) from public.attendance_records where session_id=sid)=jsonb_array_length(entries);
  assert public.student_attendance(pupil)->'items' @> jsonb_build_array(jsonb_build_object('id',sid,'status','sick','notes','private-test-751'));
  assert position('private-test-751' in public.student_attendance(peer)::text)=0;
  update public.attendance_sessions set teacher_id=other where id=sid;
  begin perform public.teacher_attendance(a.teacher_id,a.id,day); raise exception 'wrong owner'; exception when insufficient_privilege then null; end;
end;
$test$;
rollback;
