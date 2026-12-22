create or replace function public.create_booking(
  p_service_id uuid,
  p_starts_at timestamptz,
  p_barber_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_service public.services%rowtype;
  v_ends_at timestamptz;
  v_local timestamp := p_starts_at at time zone 'America/New_York';
  v_barber_id uuid;
  v_booking_id uuid;
begin
  if v_user_id is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;

  select * into v_service from public.services where id = p_service_id and is_active;

  if not found then
    raise exception 'service_not_found' using errcode = 'P0002';
  end if;

  if p_starts_at < now() + interval '30 minutes'
    or v_local::date > (now() at time zone 'America/New_York')::date + 30
    or extract(minute from v_local)::integer % 15 <> 0
    or extract(second from v_local) <> 0 then
    raise exception 'invalid_time' using errcode = '22023';
  end if;

  if (
    select count(*) from public.bookings
    where customer_id = v_user_id and status = 'pending' and hold_expires_at > now()
  ) >= 3 then
    raise exception 'too_many_holds' using errcode = 'P0001';
  end if;

  v_ends_at := p_starts_at + make_interval(mins => v_service.duration_min);

  for v_barber_id in
    select b.id
    from public.barbers b
    join public.barber_services bs on bs.barber_id = b.id and bs.service_id = p_service_id
    join public.working_hours wh on wh.barber_id = b.id
      and wh.weekday = extract(dow from v_local::date)
    where b.is_active
      and (p_barber_id is null or b.id = p_barber_id)
      and v_local::time >= wh.start_time
      and (v_ends_at at time zone 'America/New_York')::time <= wh.end_time
      and (v_ends_at at time zone 'America/New_York')::date = v_local::date
    order by b.sort_order
  loop
    update public.bookings
    set status = 'cancelled', cancelled_at = now()
    where barber_id = v_barber_id
      and status = 'pending'
      and hold_expires_at <= now()
      and tstzrange(starts_at, ends_at) && tstzrange(p_starts_at, v_ends_at);

    begin
      insert into public.bookings (
        customer_id, barber_id, service_id, starts_at, ends_at, price_cents, hold_expires_at
      )
      values (
        v_user_id, v_barber_id, p_service_id, p_starts_at, v_ends_at,
        v_service.price_cents, now() + interval '35 minutes'
      )
      returning id into v_booking_id;

      return v_booking_id;
    exception
      when exclusion_violation then
        null;
    end;
  end loop;

  raise exception 'slot_unavailable' using errcode = 'P0001';
end;
$$;
