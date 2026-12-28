-- Only the admin-checked server routes can call these functions via service_role.
create function public.admin_class_list() returns jsonb
language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'years', coalesce((select jsonb_agg(jsonb_build_object('id',id,'name',name,'is_active',is_active)
      order by start_date desc) from public.academic_years),'[]'),
    'teachers', coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'name',p.full_name)
      order by p.full_name,p.id) from public.profiles p where p.is_active and exists
      (select from public.user_roles r where r.user_id=p.id and r.role='teacher')),'[]'),
    'classes', coalesce((select jsonb_agg(jsonb_build_object(
      'id',c.id,'name',c.name,'grade_level',c.grade_level,'academic_year_id',c.academic_year_id,
      'homeroom_teacher_id',c.homeroom_teacher_id,'teacher_name',p.full_name,
      'students',(select count(*) from public.class_students s where s.class_id=c.id and s.status='active')
      ) order by y.start_date desc,c.grade_level,c.name)
      from public.classes c join public.academic_years y on y.id=c.academic_year_id
      left join public.profiles p on p.id=c.homeroom_teacher_id),'[]')
  );
$$;

create function public.admin_manage_class(p_action text, p_id uuid, p_data jsonb)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare
  cid uuid := p_id;
  yr uuid := (p_data->>'academic_year_id')::uuid;
  teacher uuid := (p_data->>'homeroom_teacher_id')::uuid;
  label text := btrim(p_data->>'name');
  grade int := (p_data->>'grade_level')::int;
  current_class public.classes%rowtype;
begin
  if p_action in ('edit','delete') then
    -- FOR UPDATE blocks concurrent inserts referencing this class until the transaction ends.
    select * into current_class from public.classes where id=cid for update;
    if not found then raise exception 'missing_class' using errcode='P0002'; end if;
  end if;
  if p_action='delete' then
    if exists(select from public.class_students where class_id=cid)
      or exists(select from public.teaching_assignments where class_id=cid)
      or exists(select from public.attendance_sessions where class_id=cid)
      or exists(select from public.report_cards where class_id=cid)
      or exists(select from public.announcements where class_id=cid)
    then raise exception 'class_in_use' using errcode='P0001'; end if;
    delete from public.classes where id=cid;
    return cid;
  end if;
  if (p_action in ('create','edit') and yr is not null and length(label) between 1 and 60
      and grade between 1 and 6) is not true then
    raise exception 'invalid_class' using errcode='22023';
  end if;
  if p_action='edit' and current_class.academic_year_id <> yr then
    raise exception 'fixed_year' using errcode='22023';
  end if;
  if teacher is not null then
    perform 1 from public.profiles p join public.user_roles r on r.user_id=p.id
      where p.id=teacher and p.is_active and r.role='teacher' for share of p,r;
    if not found then raise exception 'invalid_teacher' using errcode='23514'; end if;
  end if;
  if p_action='create' then
    insert into public.classes(name,grade_level,academic_year_id,homeroom_teacher_id)
      values(label,grade,yr,teacher) returning id into cid;
  else
    update public.classes set name=label,grade_level=grade,homeroom_teacher_id=teacher where id=cid;
  end if;
  return cid;
end;
$$;
revoke all on function public.admin_class_list(), public.admin_manage_class(text,uuid,jsonb) from public, anon, authenticated;
grant execute on function public.admin_class_list(), public.admin_manage_class(text,uuid,jsonb) to service_role;
