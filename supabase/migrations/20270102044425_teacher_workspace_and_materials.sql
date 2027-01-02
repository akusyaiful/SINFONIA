-- Teacher identity is supplied exclusively by server routes after requireRole.
create function public.teacher_workspace(p_teacher uuid,p_semester uuid,p_class uuid)
returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare
  today date := (now() at time zone 'Asia/Jakarta')::date;
  teacher_name text;
  selected uuid;
  periods jsonb;
  groups jsonb;
  roster jsonb := '[]';
begin
  select p.full_name into teacher_name from public.profiles p join public.user_roles r on r.user_id=p.id
    where p.id=p_teacher and p.is_active and not p.must_change_password and r.role='teacher';
  if not found then raise exception 'teacher_required' using errcode='42501'; end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'id',s.id,'label',initcap(s.name)||' '||y.name,'current',today between s.start_date and s.end_date,
    'assigned',exists(select from public.teaching_assignments a where a.teacher_id=p_teacher and a.semester_id=s.id)
  ) order by s.start_date desc),'[]') into periods
    from public.semesters s join public.academic_years y on y.id=s.academic_year_id where y.is_active;
  select s.id into selected from public.semesters s join public.academic_years y on y.id=s.academic_year_id
    where y.is_active and (p_semester is null or s.id=p_semester)
    order by (today between s.start_date and s.end_date) desc, (s.start_date<=today) desc, s.start_date desc limit 1;
  if p_semester is not null and selected is null then raise exception 'invalid_term' using errcode='22023'; end if;

  with mine as (
    select a.id,a.class_id,m.name subject from public.teaching_assignments a
      join public.subjects m on m.id=a.subject_id
      join public.semesters s on s.id=a.semester_id
      join public.classes c on c.id=a.class_id and c.academic_year_id=s.academic_year_id
      where a.teacher_id=p_teacher and a.semester_id=selected and (p_class is null or a.class_id=p_class)
  ), lessons as (
    select m.class_id,jsonb_agg(jsonb_build_object(
      'id',m.id,'name',m.subject,
      'schedule',coalesce((select jsonb_agg(jsonb_build_object('day',sc.day_of_week,
          'start',to_char(sc.start_time,'HH24:MI'),'end',to_char(sc.end_time,'HH24:MI'),'room',sc.room_name)
          order by sc.day_of_week,sc.start_time) from public.schedules sc where sc.teaching_assignment_id=m.id),'[]'),
      'materials',coalesce((select jsonb_agg(jsonb_build_object('id',mt.id,'title',mt.title,
          'editable',mt.created_by=p_teacher,'published',mt.published_at,'content',case when p_class is not null then mt.content end,
          'description',case when p_class is not null then mt.description end) order by mt.created_at desc)
          from public.materials mt where mt.teaching_assignment_id=m.id),'[]'),
      'tasks',coalesce((select jsonb_agg(jsonb_build_object('title',a.title,'due',a.due_at,
          'pending',(select count(*) from public.submissions sub where sub.assignment_id=a.id and sub.status='submitted'))
          order by a.due_at) from public.assignments a where a.teaching_assignment_id=m.id and a.published_at<=now()),'[]'),
      'discussion',coalesce((select jsonb_agg(d order by d.posted desc) from (
          select title,created_at posted from public.discussions where teaching_assignment_id=m.id order by created_at desc limit 3
        ) d),'[]')
    ) order by m.subject) subjects from mine m group by m.class_id
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'id',c.id,'name',c.name,'grade',c.grade_level,'homeroom',h.full_name,'isHome',coalesce(c.homeroom_teacher_id=p_teacher,false),
    'students',(select count(*) from public.class_students cs join public.profiles p on p.id=cs.student_id
       where cs.class_id=c.id and cs.status='active' and p.is_active),
    'lessons',l.subjects) order by c.grade_level,c.name),'[]') into groups
    from lessons l join public.classes c on c.id=l.class_id left join public.profiles h on h.id=c.homeroom_teacher_id;
  if p_class is not null then
    if jsonb_array_length(groups)=0 then raise exception 'class_unavailable' using errcode='P0002'; end if;
    select coalesce(jsonb_agg(jsonb_build_object('name',p.full_name,'number',cs.student_number,
       'since',cs.enrolled_at) order by p.full_name,cs.id),'[]') into roster
      from public.class_students cs join public.profiles p on p.id=cs.student_id
      where cs.class_id=p_class and cs.status='active' and p.is_active;
  end if;
  return jsonb_build_object('name',teacher_name,'periods',periods,'semester',selected,
    'classes',groups,'roster',roster,'today',today,'now',now());
end;
$$;

create function public.teacher_save_material(p_teacher uuid,p_assignment uuid,p_title text,p_content text,p_publish boolean,p_material uuid)
returns uuid language plpgsql security invoker set search_path='' as $$
declare mid uuid;
begin
  if (length(btrim(p_title)) between 1 and 150 and length(btrim(p_content)) between 1 and 20000) is not true then
    raise exception 'invalid_material' using errcode='22023';
  end if;
  perform 1 from public.teaching_assignments a
    join public.profiles p on p.id=a.teacher_id join public.user_roles r on r.user_id=p.id
    join public.semesters s on s.id=a.semester_id join public.academic_years y on y.id=s.academic_year_id
    join public.classes c on c.id=a.class_id and c.academic_year_id=y.id
    where a.id=p_assignment and a.teacher_id=p_teacher and y.is_active
      and r.role='teacher' and p.is_active and not p.must_change_password
    for share of a,p,r,y,s,c;
  if not found then raise exception 'assignment_unavailable' using errcode='P0002'; end if;
  if p_material is not null then
    update public.materials set title=btrim(p_title),content=btrim(p_content),updated_at=now(),
      published_at=case when p_publish then coalesce(published_at,now()) end
      where id=p_material and teaching_assignment_id=p_assignment and created_by=p_teacher
      returning id into mid;
    if not found then raise exception 'material_unavailable' using errcode='P0002'; end if;
    return mid;
  end if;
  insert into public.materials(teaching_assignment_id,title,content,created_by,published_at)
    values(p_assignment,btrim(p_title),btrim(p_content),p_teacher,case when p_publish then now() end)
    returning id into mid;
  return mid;
end;
$$;
revoke all on function public.teacher_workspace(uuid,uuid,uuid),public.teacher_save_material(uuid,uuid,text,text,boolean,uuid)
  from public,anon,authenticated;
grant execute on function public.teacher_workspace(uuid,uuid,uuid),public.teacher_save_material(uuid,uuid,text,text,boolean,uuid)
  to service_role;

create function public.student_materials(p_student uuid) returns jsonb
language sql stable security invoker set search_path='' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id',m.id,'title',m.title,'description',m.description,
    'content',m.content,'subject',sub.name,'teacher',t.full_name,'semester',s.name,'published',m.published_at)
    order by m.published_at desc),'[]')
  from public.class_students cs join public.classes c on c.id=cs.class_id
    join public.academic_years y on y.id=c.academic_year_id
    join public.teaching_assignments a on a.class_id=c.id
    join public.semesters s on s.id=a.semester_id and s.academic_year_id=y.id
    join public.subjects sub on sub.id=a.subject_id
    join public.profiles t on t.id=a.teacher_id
    join public.materials m on m.teaching_assignment_id=a.id
    join public.profiles p on p.id=cs.student_id
    where cs.student_id=p_student and cs.status='active' and p.is_active and not p.must_change_password
      and exists(select from public.user_roles r where r.user_id=p_student and r.role='student')
      and y.is_active and m.published_at<=now();
$$;
revoke all on function public.student_materials(uuid) from public,anon,authenticated;
grant execute on function public.student_materials(uuid) to service_role;
