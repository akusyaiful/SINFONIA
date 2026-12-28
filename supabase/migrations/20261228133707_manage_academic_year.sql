-- Preserve existing semesters and all foreign keys when an admin edits dates.
create unique index academic_years_one_active on public.academic_years (is_active) where is_active;

create function public.manage_academic_year(p_action text, p_id uuid, p_data jsonb)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare
  v_id uuid := p_id;
  v_active boolean;
  v_name text := p_data->>'name';
  y1 date := (p_data->>'start_date')::date;
  y2 date := (p_data->>'end_date')::date;
  a1 date := (p_data->>'ganjil_start')::date;
  a2 date := (p_data->>'ganjil_end')::date;
  b1 date := (p_data->>'genap_start')::date;
  b2 date := (p_data->>'genap_end')::date;
begin
  -- Serialize calendar writes, including two competing activations.
  lock table public.academic_years in share row exclusive mode;
  if p_action <> 'create' then
    select is_active into v_active from public.academic_years where id = v_id for update;
    if not found then raise exception 'missing_year' using errcode = 'P0002'; end if;
  end if;

  if p_action = 'activate' then
    if (select count(*) from public.semesters where academic_year_id = v_id) <> 2 then
      raise exception 'incomplete_period' using errcode = '23514';
    end if;
    update public.academic_years set is_active = false where is_active and id <> v_id;
    update public.academic_years set is_active = true where id = v_id;
  elsif p_action = 'delete' then
    if v_active then raise exception 'active_year' using errcode = 'P0001'; end if;
    -- Existing FKs reject references from classes, assignments, grades and reports.
    delete from public.academic_years where id = v_id;
  elsif p_action in ('create','edit') then
    if (v_name = extract(year from y1)::int::text || '/' || extract(year from y2)::int::text
        and extract(year from y2) = extract(year from y1) + 1
        and y1 <= a1 and a1 <= a2 and a2 < b1 and b1 <= b2 and b2 <= y2) is not true then
      raise exception 'invalid_period' using errcode = '23514';
    end if;
    if exists (select from public.academic_years where (p_action = 'create' or id <> v_id)
               and start_date <= y2 and end_date >= y1) then
      raise exception 'overlapping_period' using errcode = '23P01';
    end if;
    if p_action = 'create' then
      insert into public.academic_years(name,start_date,end_date,is_active)
      values (v_name,y1,y2,false) returning id into v_id;
    else
      update public.academic_years set name=v_name,start_date=y1,end_date=y2 where id=v_id;
    end if;
    insert into public.semesters(academic_year_id,name,start_date,end_date)
    values (v_id,'ganjil',a1,a2),(v_id,'genap',b1,b2)
    on conflict (academic_year_id,name) do update
    set start_date=excluded.start_date,end_date=excluded.end_date;
  else
    raise exception 'unknown_action' using errcode = '22023';
  end if;
  return v_id;
end;
$$;
revoke all on function public.manage_academic_year(text,uuid,jsonb) from public, anon, authenticated;
grant execute on function public.manage_academic_year(text,uuid,jsonb) to service_role;
