-- Read finalized assignment scores directly. No grade copies or synchronization triggers.
create function public.grade_recap(p_actor uuid,p_teacher boolean,p_lesson uuid default null)
returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare
  today date := (now() at time zone 'Asia/Jakarta')::date;
  periods jsonb;
  current_term uuid;
  groups jsonb;
begin
  if not exists(select 1 from public.profiles p join public.user_roles r on r.user_id=p.id
    where p.id=p_actor and p.is_active and not p.must_change_password
      and r.role::text=case when p_teacher then 'teacher' else 'student' end)
    then raise insufficient_privilege; end if;

  select coalesce(jsonb_agg(jsonb_build_object('id',s.id,'label',initcap(s.name)||' '||y.name)
    order by s.start_date desc),'[]'),
    (array_agg(s.id order by s.start_date desc) filter(where today between s.start_date and s.end_date))[1]
    into periods,current_term from public.semesters s join public.academic_years y on y.id=s.academic_year_id
    where y.is_active;

  if p_teacher and not exists(select 1 from public.teaching_assignments a
    join public.classes c on c.id=a.class_id join public.academic_years y on y.id=c.academic_year_id and y.is_active
    join public.semesters s on s.id=a.semester_id and s.academic_year_id=y.id
    where a.id=p_lesson and a.teacher_id=p_actor) then raise no_data_found; end if;

  with eligible as (
    select a.id lesson,a.semester_id term,m.name subject,c.name class_name,p.id pupil,p.full_name
    from public.teaching_assignments a join public.classes c on c.id=a.class_id
    join public.academic_years y on y.id=c.academic_year_id and y.is_active
    join public.semesters s on s.id=a.semester_id and s.academic_year_id=y.id
    join public.subjects m on m.id=a.subject_id
    join public.class_students cs on cs.class_id=c.id and cs.status='active'
    join public.profiles p on p.id=cs.student_id and p.is_active
    where (p_teacher and a.id=p_lesson and a.teacher_id=p_actor)
       or (not p_teacher and p.id=p_actor)
  ), marks as (
    select e.lesson,e.pupil,b.id,'assignment' kind,t.title,b.score,t.max_score,b.feedback,b.graded_at recorded
      from eligible e join public.assignments t on t.teaching_assignment_id=e.lesson and t.published_at<=now()
      join public.submissions b on b.assignment_id=t.id and b.student_id=e.pupil
      where b.status='graded' and b.score is not null
    union all
    select e.lesson,e.pupil,g.id,g.assessment_type,g.assessment_name,g.score,g.max_score,null,g.created_at
      from eligible e join public.grades g on g.teaching_assignment_id=e.lesson and g.student_id=e.pupil
      and g.semester_id=e.term where g.assessment_type<>'assignment'
  ), lists as (
    select lesson,pupil,jsonb_agg(jsonb_build_object('id',id,'kind',kind,'title',title,
      'score',score,'max',max_score,'feedback',feedback,'recorded',recorded)
      order by recorded desc nulls last,id) items from marks group by lesson,pupil
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'id',case when p_teacher then e.pupil else e.lesson end,'term',e.term,
    'name',case when p_teacher then e.full_name else e.subject end,
    'className',e.class_name,'items',coalesce(l.items,'[]'::jsonb))
    order by e.subject,e.full_name,e.pupil,e.lesson),'[]') into groups
    from eligible e left join lists l using(lesson,pupil);
  return jsonb_build_object('periods',periods,'current',current_term,'groups',groups);
end;
$$;
revoke all on function public.grade_recap(uuid,boolean,uuid) from public,anon,authenticated;
grant execute on function public.grade_recap(uuid,boolean,uuid) to service_role;
