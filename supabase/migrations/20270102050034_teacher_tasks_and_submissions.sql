-- Identity and role are supplied by the guarded server routes only.
create function public.learning_tasks(p_actor uuid,p_teacher boolean,p_term uuid default null)
returns jsonb language sql stable security invoker set search_path='' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id',t.id,'lesson',a.id,'subject',m.name,'group',c.name,'term',s.name,
    'title',t.title,'description',t.description,'instructions',t.instructions,'due',t.due_at,
    'closed',coalesce(t.due_at<=now(),false),'published',t.published_at,'max',t.max_score,
    'answers',(select coalesce(jsonb_agg(jsonb_build_object(
       'id',b.id,'name',p.full_name,'answer',b.answer_text,'sent',b.submitted_at,
       'status',b.status,'score',b.score,'feedback',b.feedback
    ) order by b.submitted_at desc),'[]') from public.submissions b join public.profiles p on p.id=b.student_id
      where b.assignment_id=t.id and case when p_teacher then b.status<>'draft' else b.student_id=p_actor end)
  ) order by t.due_at asc nulls last,t.created_at desc),'[]')
  from public.assignments t join public.teaching_assignments a on a.id=t.teaching_assignment_id
  join public.classes c on c.id=a.class_id join public.subjects m on m.id=a.subject_id
  join public.semesters s on s.id=a.semester_id and s.academic_year_id=c.academic_year_id
  join public.academic_years y on y.id=c.academic_year_id and y.is_active
  where exists(select from public.profiles p join public.user_roles r on r.user_id=p.id
    where p.id=p_actor and p.is_active and not p.must_change_password
    and r.role::text=case when p_teacher then 'teacher' else 'student' end)
  and case when p_teacher then a.teacher_id=p_actor and s.id=p_term
    else t.published_at<=now() and exists(select from public.class_students cs
      where cs.class_id=c.id and cs.student_id=p_actor and cs.status='active') end
$$;

create function public.manage_task(p_actor uuid,p_teacher boolean,p_action text,p_target uuid,
  p_text text default null,p_title text default null,p_due timestamptz default null,p_points numeric default null)
returns uuid language plpgsql security invoker set search_path='' as $$
declare
  lesson uuid;
  task public.assignments%rowtype;
  result uuid;
begin
  if not exists(select from public.profiles p join public.user_roles r on r.user_id=p.id
    where p.id=p_actor and p.is_active and not p.must_change_password
      and r.role::text=case when p_teacher then 'teacher' else 'student' end)
    then raise insufficient_privilege; end if;
  if p_teacher and p_action in ('create','publish','release','grade') then
    if p_action='grade' then
      select assignment_id into result from public.submissions where id=p_target;
    else result:=p_target; end if;
    if p_action in ('release','grade') then
      select * into task from public.assignments where id=result for update;
      lesson:=task.teaching_assignment_id;
    else lesson:=p_target; end if;
    perform 1 from public.teaching_assignments a join public.classes c on c.id=a.class_id
      join public.semesters s on s.id=a.semester_id and s.academic_year_id=c.academic_year_id
      join public.academic_years y on y.id=c.academic_year_id and y.is_active
      where a.id=lesson and a.teacher_id=p_actor for share of a;
    if not found then raise no_data_found; end if;
    if p_action='grade' then
      if p_points is null or p_points<0 or p_points>task.max_score or length(p_text)>2000 then raise invalid_parameter_value; end if;
      update public.submissions set status='graded',score=p_points,feedback=nullif(trim(p_text),''),
        graded_by=p_actor,graded_at=now(),updated_at=now()
        where id=p_target and assignment_id=task.id and status='submitted';
      if not found then raise exception 'locked' using errcode='P0001'; end if;
      return p_target;
    elsif p_action='release' then
      if task.published_at is not null or p_due is null or p_due<=clock_timestamp() or coalesce(length(trim(p_title)),0) not between 1 and 160 or coalesce(length(trim(p_text)),0) not between 1 and 10000 or p_points is null or p_points not between 1 and 1000 then raise invalid_parameter_value; end if;
      update public.assignments set title=trim(p_title),instructions=trim(p_text),due_at=p_due,max_score=p_points,published_at=now(),updated_at=now() where id=task.id;
      return task.id;
    end if;
    if coalesce(length(trim(p_title)),0) not between 1 and 160 or coalesce(length(trim(p_text)),0) not between 1 and 10000
      or p_due is null or p_due<=clock_timestamp() or p_points is null or p_points not between 1 and 1000 then raise invalid_parameter_value; end if;
    insert into public.assignments(teaching_assignment_id,title,instructions,due_at,max_score,created_by,published_at)
      values(lesson,trim(p_title),trim(p_text),p_due,p_points,p_actor,case when p_action='publish' then now() end)
      returning id into result;
  elsif not p_teacher and p_action in ('draft','submit') then
    if coalesce(length(trim(p_text)),0) not between 1 and 20000 then raise invalid_parameter_value; end if;
    select t.* into task from public.assignments t join public.teaching_assignments a on a.id=t.teaching_assignment_id
      join public.classes c on c.id=a.class_id join public.semesters s on s.id=a.semester_id and s.academic_year_id=c.academic_year_id
      join public.academic_years y on y.id=c.academic_year_id and y.is_active
      join public.class_students cs on cs.class_id=c.id and cs.student_id=p_actor and cs.status='active'
      where t.id=p_target and t.published_at<=now() for share of t,a,cs;
    if not found then raise no_data_found; end if;
    if task.due_at<=clock_timestamp() then raise exception 'closed' using errcode='P0001'; end if;
    insert into public.submissions as b(assignment_id,student_id,answer_text,status,submitted_at)
      values(task.id,p_actor,trim(p_text),case when p_action='draft' then 'draft' else 'submitted' end,
        case when p_action='submit' then now() end)
      on conflict(assignment_id,student_id) do update set answer_text=excluded.answer_text,status=excluded.status,
        submitted_at=excluded.submitted_at,updated_at=now() where b.status='draft'
      returning id into result;
    if not found then raise exception 'locked' using errcode='P0001'; end if;
  else raise insufficient_privilege; end if;
  return result;
end;
$$;
revoke all on function public.learning_tasks(uuid,boolean,uuid),public.manage_task(uuid,boolean,text,uuid,text,text,timestamptz,numeric) from public,anon,authenticated;
grant execute on function public.learning_tasks(uuid,boolean,uuid),public.manage_task(uuid,boolean,text,uuid,text,text,timestamptz,numeric) to service_role;
