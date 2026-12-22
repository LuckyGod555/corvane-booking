drop policy "Bookings: admin updates status" on public.bookings;

revoke update (status) on public.bookings from authenticated;

revoke update on public.bookings from authenticated;

drop policy "Barbers: admin inserts" on public.barbers;
drop policy "Barbers: admin updates" on public.barbers;
drop policy "Barbers: admin deletes" on public.barbers;
drop policy "Services: admin inserts" on public.services;
drop policy "Services: admin updates" on public.services;
drop policy "Services: admin deletes" on public.services;
drop policy "Barber services: admin inserts" on public.barber_services;
drop policy "Barber services: admin deletes" on public.barber_services;
drop policy "Working hours: admin inserts" on public.working_hours;
drop policy "Working hours: admin updates" on public.working_hours;
drop policy "Working hours: admin deletes" on public.working_hours;

revoke insert, update, delete on public.barbers, public.services, public.barber_services, public.working_hours
from anon, authenticated;

create function public.mark_booking(p_booking_id uuid, p_status public.booking_status)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (select private.is_admin()) then
    raise exception 'not_authorized' using errcode = '42501';
  end if;

  if p_status not in ('completed', 'no_show') then
    raise exception 'invalid_status' using errcode = '22023';
  end if;

  update public.bookings
  set status = p_status
  where id = p_booking_id
    and status = 'confirmed'
    and starts_at <= now();

  if not found then
    raise exception 'not_markable' using errcode = 'P0001';
  end if;
end;
$$;

revoke execute on function public.mark_booking(uuid, public.booking_status) from public, anon;

grant execute on function public.mark_booking(uuid, public.booking_status) to authenticated;
