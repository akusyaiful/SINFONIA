-- Referenced teaching records use cascading deletes. Check under a row lock before mutation.
create or replace function public.teaching_usage(p_id uuid) returns text[]
language sql stable security invoker set search_path='' as $$
  select array_remove(array[
    case when exists(select from public.schedules where teaching_assignment_id=p_id) then 'jadwal' end,
    case when exists(select from public.materials where teaching_assignment_id=p_id) then 'materi' end,
    case when exists(select from public.assignments where teaching_assignment_id=p_id) then 'tugas' end,
    case when exists(select from public.quizzes where teaching_assignment_id=p_id) then 'kuis' end,
    case when exists(select from public.grades where teaching_assignment_id=p_id) then 'nilai' end,
    case when exists(
      select from public.teaching_assignments a join public.semesters s on s.id=a.semester_id
        join public.attendance_sessions t on t.class_id=a.class_id and t.subject_id=a.subject_id
          and t.teacher_id=a.teacher_id and t.attendance_date between s.start_date and s.end_date
      where a.id=p_id
    ) then 'presensi' end,
    case when exists(select from public.discussions where teaching_assignment_id=p_id) then 'diskusi' end
  ],null);
$$;
