-- One enrollment per class and student exists already. Keep transitions when a student returns.
create table public.class_membership_events (
  id bigint generated always as identity primary key,
  student_id uuid not null references public.profiles(id) on delete cascade,
  class_id uuid not null references public.classes(id),
  status text not null,
  enrolled_at date,
  changed_at timestamptz not null default clock_timestamp()
);
alter table public.class_membership_events enable row level security;
revoke all on public.class_membership_events from public, anon, authenticated;
grant select, insert on public.class_membership_events to service_role;
create index membership_student_events on public.class_membership_events(student_id,changed_at desc);
create index membership_class_events on public.class_membership_events(class_id);

create function public.record_class_membership() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
  if old.status is distinct from new.status then
    insert into public.class_membership_events(student_id,class_id,status,enrolled_at)
    values(old.student_id,old.class_id,old.status,old.enrolled_at);
  end if;
  return new;
end;
$$;
create trigger record_class_membership before update of status on public.class_students
for each row execute function public.record_class_membership();

create function public.admin_place_student(p_student uuid,p_class uuid,p_input jsonb)
returns uuid language plpgsql security invoker set search_path='' as $$
declare
  yr uuid;
  source_id uuid := (p_input->>'source_id')::uuid;
  op text := p_input->>'operation';
  current_id uuid;
  prior public.class_students%rowtype;
  dest public.class_students%rowtype;
  number_value text;
  next_status text;
  entry_date date;
begin
  -- Serialize all class changes for one student, including edits from the student form.
  perform 1 from public.profiles p join public.user_roles r on r.user_id=p.id
    where p.id=p_student and r.role='student' and (op='profile' or p.is_active)
    for update of p;
  if not found or (op in ('assign','transfer','profile')) is not true then
    raise exception 'invalid_student' using errcode='22023';
  end if;
  select academic_year_id into yr from public.classes where id=p_class for update;
  if not found then raise exception 'missing_class' using errcode='P0002'; end if;

  select cs.* into prior from public.class_students cs join public.classes c on c.id=cs.class_id
    where c.academic_year_id=yr and cs.student_id=p_student and cs.status='active';
  if (op='assign' and prior.id is not null) or
     (op='transfer' and (source_id is null or prior.class_id is distinct from source_id or source_id=p_class)) then
    raise exception 'stale_placement' using errcode='P0001';
  end if;
  select * into dest from public.class_students where student_id=p_student and class_id=p_class;
  next_status := case when op='profile' then coalesce(p_input->>'class_status',dest.status,'active') else 'active' end;
  number_value := case when p_input ? 'student_number' then nullif(btrim(p_input->>'student_number'),'')
    when op='transfer' then coalesce(prior.student_number,dest.student_number) else dest.student_number end;
  entry_date := coalesce((p_input->>'enrolled_at')::date,
    case when op='profile' then dest.enrolled_at end,(now() at time zone 'Asia/Jakarta')::date);
  if length(number_value)>30 then raise exception 'invalid_number' using errcode='22023'; end if;
  if number_value is not null and exists(select from public.class_students
    where class_id=p_class and student_number=number_value and student_id<>p_student) then
    raise exception 'duplicate_number' using errcode='23505';
  end if;
  if next_status='active' then
    update public.class_students cs set status='transferred' from public.classes c
      where cs.class_id=c.id and c.academic_year_id=yr and cs.student_id=p_student
      and cs.status='active' and cs.class_id<>p_class;
  end if;
  insert into public.class_students(student_id,class_id,student_number,enrolled_at,status)
    values(p_student,p_class,number_value,entry_date,next_status)
    on conflict (class_id,student_id) do update set status=excluded.status,
      student_number=excluded.student_number,enrolled_at=excluded.enrolled_at
    returning id into current_id;
  return current_id;
end;
$$;

create function public.admin_class_members(p_class uuid) returns jsonb
language sql stable security invoker set search_path='' as $$
  select jsonb_build_object('name',c.name,'year',y.name,'teacher',teacher.full_name,
    'targets',coalesce((select jsonb_agg(jsonb_build_object('id',t.id,'name',t.name) order by t.grade_level,t.name)
      from public.classes t where t.academic_year_id=y.id and t.id<>c.id),'[]'),
    'members',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'name',p.full_name,
      'number',cs.student_number,'status',cs.status,'date',cs.enrolled_at,'enabled',p.is_active)
      order by p.full_name,p.id) from public.class_students cs join public.profiles p on p.id=cs.student_id
      where cs.class_id=c.id),'[]'),
    'available',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'name',p.full_name,'email',p.email)
      order by p.full_name,p.id) from public.profiles p join public.user_roles r on r.user_id=p.id
      where p.is_active and r.role='student' and not exists(select from public.class_students s
        join public.classes t on t.id=s.class_id where s.student_id=p.id and t.academic_year_id=y.id and s.status='active')),'[]')
  ) from public.classes c join public.academic_years y on y.id=c.academic_year_id
    left join public.profiles teacher on teacher.id=c.homeroom_teacher_id where c.id=p_class;
$$;

create function public.admin_student_history(p_student uuid) returns jsonb
language sql stable security invoker set search_path='' as $$
  select coalesce(jsonb_agg(jsonb_build_object('name',c.name,'year',y.name,'status',s.status,
    'date',s.enrolled_at,'changed',s.changed_at) order by y.start_date desc, s.changed_at desc nulls first,
    (s.status='active') desc,s.enrolled_at desc,c.name),'[]')
  from (
    select class_id,status,enrolled_at,null::timestamptz changed_at from public.class_students where student_id=p_student
    union all
    select class_id,status,enrolled_at,changed_at from public.class_membership_events where student_id=p_student
  ) s join public.classes c on c.id=s.class_id join public.academic_years y on y.id=c.academic_year_id;
$$;
revoke all on function public.record_class_membership(),public.admin_place_student(uuid,uuid,jsonb),
  public.admin_class_members(uuid),public.admin_student_history(uuid) from public,anon,authenticated;
grant execute on function public.admin_place_student(uuid,uuid,jsonb),public.admin_class_members(uuid),
  public.admin_student_history(uuid) to service_role;
