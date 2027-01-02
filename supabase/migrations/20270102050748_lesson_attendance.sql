alter table public.attendance_sessions add column revision integer not null default 1;

-- One session per class, subject and school date. Only the recording teacher can revise it.
create function public.teacher_attendance(p_teacher uuid,p_lesson uuid,p_date date default null,
  p_revision integer default null,p_rows jsonb default null)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare
  cls uuid; subj uuid; first_day date; last_day date; school_day date;
  session_row public.attendance_sessions%rowtype;
  roster uuid[];
begin
  select a.class_id,a.subject_id,s.start_date,least(s.end_date,(now() at time zone 'Asia/Jakarta')::date)
    into cls,subj,first_day,last_day
    from public.teaching_assignments a join public.classes c on c.id=a.class_id
    join public.semesters s on s.id=a.semester_id and s.academic_year_id=c.academic_year_id
    join public.academic_years y on y.id=c.academic_year_id and y.is_active
    join public.profiles p on p.id=a.teacher_id and p.is_active and not p.must_change_password
    join public.user_roles r on r.user_id=p.id and r.role='teacher'
    where a.id=p_lesson and a.teacher_id=p_teacher for share of a,s,c,y;
  if not found then raise no_data_found; end if;
  school_day:=coalesce(p_date,last_day);
  if school_day not between first_day and last_day then raise invalid_parameter_value; end if;

  select * into session_row from public.attendance_sessions
    where class_id=cls and subject_id=subj and attendance_date=school_day for update;
  if found and session_row.teacher_id is distinct from p_teacher then raise insufficient_privilege; end if;
  select array_agg(id order by full_name,id) into roster from (
    select p.id,p.full_name from public.class_students cs join public.profiles p on p.id=cs.student_id
    where cs.class_id=cls and cs.status='active' and p.is_active and cs.enrolled_at<=school_day
    for share of cs,p
  ) members;
  if p_rows is not null then
    if p_revision is distinct from coalesce(session_row.revision,0) then raise exception 'stale'; end if;
    if p_date is null or roster is null or jsonb_typeof(p_rows)<>'array'
      or jsonb_array_length(p_rows)<>cardinality(roster)
      or (select count(distinct x.id) from jsonb_to_recordset(p_rows) x(id uuid,status text,notes text)
        where x.id=any(roster) and x.status in ('present','sick','permitted','absent')
        and coalesce(length(x.notes),0)<=300)<>cardinality(roster)
      then raise invalid_parameter_value; end if;
    if session_row.id is null then
      insert into public.attendance_sessions(class_id,subject_id,teacher_id,attendance_date)
        values(cls,subj,p_teacher,school_day) on conflict do nothing returning * into session_row;
      if not found then raise exception 'stale'; end if;
    else
      update public.attendance_sessions set revision=revision+1 where id=session_row.id returning * into session_row;
    end if;
    insert into public.attendance_records(session_id,student_id,status,notes,recorded_by)
      select session_row.id,x.id,x.status,nullif(trim(x.notes),''),p_teacher
      from jsonb_to_recordset(p_rows) x(id uuid,status text,notes text)
      on conflict(session_id,student_id) do update set status=excluded.status,notes=excluded.notes,recorded_by=excluded.recorded_by;
  end if;
  return jsonb_build_object('date',school_day,'min',first_day,'max',last_day,'revision',coalesce(session_row.revision,0),
    'rows',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'name',p.full_name,
      'status',coalesce(b.status,''),'notes',coalesce(b.notes,'')) order by p.full_name,p.id)
      from public.profiles p left join public.attendance_records b on b.student_id=p.id and b.session_id=session_row.id
      where p.id=any(roster)),'[]'));
end;
$$;

create function public.student_attendance(p_student uuid)
returns jsonb language sql stable security invoker set search_path='' as $$
  select jsonb_build_object('month',to_char(now() at time zone 'Asia/Jakarta','YYYY-MM'),
    'items',coalesce(jsonb_agg(jsonb_build_object('id',s.id,'date',s.attendance_date,
      'subject',coalesce(m.name,'Presensi kelas'),'group',c.name,'status',b.status,'notes',b.notes)
      order by s.attendance_date desc,m.name,s.id),'[]'))
  from public.attendance_records b join public.attendance_sessions s on s.id=b.session_id
  join public.classes c on c.id=s.class_id left join public.subjects m on m.id=s.subject_id
  join public.profiles p on p.id=b.student_id and p.is_active and not p.must_change_password
  where b.student_id=p_student and exists(select from public.user_roles r where r.user_id=p_student and r.role='student')
$$;
revoke all on function public.teacher_attendance(uuid,uuid,date,integer,jsonb),public.student_attendance(uuid) from public,anon,authenticated;
grant execute on function public.teacher_attendance(uuid,uuid,date,integer,jsonb),public.student_attendance(uuid) to service_role;
