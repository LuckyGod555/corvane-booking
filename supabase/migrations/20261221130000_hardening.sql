create schema if not exists private;

grant usage on schema private to anon, authenticated;

alter function public.is_admin() set schema private;

revoke execute on function private.is_admin() from public;

grant execute on function private.is_admin() to anon, authenticated;

drop policy "Barbers: admin writes" on public.barbers;
drop policy "Services: admin writes" on public.services;
drop policy "Barber services: admin writes" on public.barber_services;
drop policy "Working hours: admin writes" on public.working_hours;

create policy "Barbers: admin inserts" on public.barbers for insert to authenticated
with check ((select private.is_admin()));

create policy "Barbers: admin updates" on public.barbers for update to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

create policy "Barbers: admin deletes" on public.barbers for delete to authenticated
using ((select private.is_admin()));

create policy "Services: admin inserts" on public.services for insert to authenticated
with check ((select private.is_admin()));

create policy "Services: admin updates" on public.services for update to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

create policy "Services: admin deletes" on public.services for delete to authenticated
using ((select private.is_admin()));

create policy "Barber services: admin inserts" on public.barber_services for insert to authenticated
with check ((select private.is_admin()));

create policy "Barber services: admin deletes" on public.barber_services for delete to authenticated
using ((select private.is_admin()));

create policy "Working hours: admin inserts" on public.working_hours for insert to authenticated
with check ((select private.is_admin()));

create policy "Working hours: admin updates" on public.working_hours for update to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

create policy "Working hours: admin deletes" on public.working_hours for delete to authenticated
using ((select private.is_admin()));

create index barber_services_service_idx on public.barber_services (service_id);

create index bookings_service_idx on public.bookings (service_id);
