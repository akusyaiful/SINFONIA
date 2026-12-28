-- Referenced teaching records use cascading deletes. Check under a row lock before mutation.
create function public.teaching_usage(p_id uuid) returns text[]
language sql stable security invoker set search_path='' as $$
  select array_remove(array[
    case when exists(select from public.schedules where teaching_assignment_id=p_id) then 'jadwal' end,
    case when exists(select from public.materials where teaching_assignment_id=p_id) then 'materi' end,
    case when exists(select from public.assignments where teaching_assignment_id=p_id) then 'tugas' end,
    case when exists(select from public.quizzes where teaching_assignment_id=p_id) then 'kuis' end,
    case when exists(select from public.grades where teaching_assignment_id=p_id) then 'nilai' end,
    case when exists(select from public.discussions where teaching_assignment_id=p_id) then 'diskusi' end
  ],null);
$$;

create function public.admin_teaching_list() returns jsonb
language sql stable security invoker set search_path='' as $$
  select public.admin_class_list() || jsonb_build_object(
    'subjects',coalesce((select jsonb_agg(jsonb_build_object('id',id,'name',name) order by name) from public.subjects),'[]'),
    'semesters',coalesce((select jsonb_agg(jsonb_build_object('id',id,'name',name,'academic_year_id',academic_year_id,
      'current',(now() at time zone 'Asia/Jakarta')::date between start_date and end_date)
      order by start_date desc) from public.semesters),'[]'),
    'items',coalesce((select jsonb_agg(jsonb_build_object(
      'id',a.id,'teacher_id',a.teacher_id,'class_id',a.class_id,'subject_id',a.subject_id,
      'semester_id',a.semester_id,'academic_year_id',c.academic_year_id,
      'teacher',p.full_name,'subject',m.name,'class_name',c.name,'semester',s.name,'year',y.name,
      'usage',public.teaching_usage(a.id))
      order by s.start_date desc,c.grade_level,c.name,m.name,p.full_name,a.id)
      from public.teaching_assignments a
      join public.classes c on c.id=a.class_id
      join public.subjects m on m.id=a.subject_id
      join public.semesters s on s.id=a.semester_id
      join public.academic_years y on y.id=c.academic_year_id
      join public.profiles p on p.id=a.teacher_id),'[]')
  );
$$;

create function public.admin_manage_teaching(p_action text,p_id uuid,p_data jsonb)
returns uuid language plpgsql security invoker set search_path='' as $$
declare
  result_id uuid := p_id;
  teacher uuid := (p_data->>'teacher_id')::uuid;
  cls uuid := (p_data->>'class_id')::uuid;
  subj uuid := (p_data->>'subject_id')::uuid;
  term uuid := (p_data->>'semester_id')::uuid;
begin
  if p_action in ('edit','delete') then
    perform 1 from public.teaching_assignments where id=p_id for update;
    if not found then raise exception 'missing_link' using errcode='P0002'; end if;
    if cardinality(public.teaching_usage(p_id))>0 then
      raise exception 'teaching_in_use' using errcode='P0001';
    end if;
  end if;
  if p_action='delete' then
    delete from public.teaching_assignments where id=p_id;
    return p_id;
  end if;
  perform 1 from public.profiles p join public.user_roles r on r.user_id=p.id
    where p.id=teacher and p.is_active and r.role='teacher' for share of p,r;
  if not found then raise exception 'invalid_teacher' using errcode='23514'; end if;
  perform 1 from public.classes c join public.semesters s on s.academic_year_id=c.academic_year_id
    where c.id=cls and s.id=term for share of c,s;
  if not found then raise exception 'invalid_period' using errcode='22023'; end if;
  if subj is null then raise exception 'missing_subject' using errcode='23503'; end if;
  if p_action='create' then
    insert into public.teaching_assignments(class_id,subject_id,teacher_id,semester_id)
      values(cls,subj,teacher,term) returning id into result_id;
  elsif p_action='edit' then
    update public.teaching_assignments set class_id=cls,subject_id=subj,teacher_id=teacher,semester_id=term where id=p_id;
  else
    raise exception 'invalid_action' using errcode='22023';
  end if;
  return result_id;
end;
$$;
revoke all on function public.teaching_usage(uuid),public.admin_teaching_list(),public.admin_manage_teaching(text,uuid,jsonb)
  from public,anon,authenticated;
grant execute on function public.teaching_usage(uuid),public.admin_teaching_list(),public.admin_manage_teaching(text,uuid,jsonb)
  to service_role;
