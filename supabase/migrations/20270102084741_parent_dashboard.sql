create function public.parent_dashboard(p_parent uuid,p_student uuid default null)
returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare
  guardian text; children jsonb; selected uuid; tasks jsonb;
begin
  select p.full_name into guardian from public.profiles p join public.user_roles r on p.id=r.user_id
    where p.id=p_parent and p.is_active and not p.must_change_password and r.role='parent';
  if not found then raise insufficient_privilege; end if;

  select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'name',p.full_name,
    'className',(select string_agg(c.name,', ' order by c.name) from public.class_students cs
      join public.classes c on c.id=cs.class_id join public.academic_years y on y.id=c.academic_year_id
      where cs.student_id=p.id and cs.status='active' and y.is_active))
    order by p.full_name,p.id),'[]') into children
    from public.parent_student l join public.profiles p on p.id=l.student_id
    where l.parent_id=p_parent and p.is_active and not p.must_change_password
      and exists(select from public.user_roles r where r.user_id=p.id and r.role='student');
  selected:=coalesce(p_student,(children#>>'{0,id}')::uuid);
  if selected is null then return jsonb_build_object('guardian',guardian,'children',children,'selected',null); end if;
  if not (children @> jsonb_build_array(jsonb_build_object('id',selected))) then raise no_data_found; end if;

  -- Expose task status only. A private draft is indistinguishable from no submission.
  select coalesce(jsonb_agg(jsonb_build_object('id',t.id,'title',t.title,'subject',m.name,
    'due',t.due_at,'term',a.semester_id,'status',coalesce(b.status,
      case when t.due_at<=now() then 'late' else 'pending' end))
    order by t.due_at nulls last,t.id),'[]') into tasks
    from public.assignments t join public.teaching_assignments a on a.id=t.teaching_assignment_id
    join public.subjects m on m.id=a.subject_id join public.classes c on c.id=a.class_id
    join public.semesters s on s.id=a.semester_id and s.academic_year_id=c.academic_year_id
    join public.academic_years y on y.id=c.academic_year_id and y.is_active
    left join public.submissions b on b.assignment_id=t.id and b.student_id=selected and b.status<>'draft'
    where t.published_at<=now() and exists(select from public.class_students cs
      where cs.class_id=c.id and cs.student_id=selected and cs.status='active');
  return jsonb_build_object('guardian',guardian,'children',children,'selected',selected,'tasks',tasks,
    'grades',public.grade_recap(selected,false),'attendance',public.student_attendance(selected));
end;
$$;
revoke all on function public.parent_dashboard(uuid,uuid) from public,anon,authenticated;
grant execute on function public.parent_dashboard(uuid,uuid) to service_role;
