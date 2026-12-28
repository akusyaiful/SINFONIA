-- The existing UNIQUE(name) is case-sensitive. Enforce the same normalization as the form.
create unique index subjects_normalized_name_key on public.subjects
  (lower(btrim(regexp_replace(name, '[[:space:]]+', ' ', 'g'))));

create function public.admin_subject_list() returns jsonb
language sql stable security invoker set search_path='' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', s.id, 'name', s.name, 'description', s.description,
    'assignments', coalesce(t.total,0), 'teachers', coalesce(t.teachers,0),
    'classes', coalesce(t.classes,0), 'sessions', coalesce(a.total,0)
  ) order by lower(s.name), s.id), '[]'::jsonb)
  from public.subjects s
  left join (
    select subject_id, count(*) total, count(distinct teacher_id) teachers, count(distinct class_id) classes
    from public.teaching_assignments group by subject_id
  ) t on t.subject_id=s.id
  left join (
    select subject_id, count(*) total from public.attendance_sessions group by subject_id
  ) a on a.subject_id=s.id;
$$;

create function public.admin_delete_subject(p_id uuid) returns uuid
language plpgsql security invoker set search_path='' as $$
begin
  -- Lock before checking references. Attendance normally sets its subject to null on delete.
  perform 1 from public.subjects where id=p_id for update;
  if not found then raise exception 'missing_subject' using errcode='P0002'; end if;
  if exists(select from public.teaching_assignments where subject_id=p_id)
    or exists(select from public.attendance_sessions where subject_id=p_id) then
    raise exception 'subject_in_use' using errcode='P0001';
  end if;
  delete from public.subjects where id=p_id;
  return p_id;
end;
$$;
revoke all on function public.admin_subject_list(),public.admin_delete_subject(uuid) from public,anon,authenticated;
grant execute on function public.admin_subject_list(),public.admin_delete_subject(uuid) to service_role;
