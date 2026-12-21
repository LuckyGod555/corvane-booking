create extension if not exists btree_gist with schema extensions;

create type public.user_role as enum ('customer', 'admin');

create type public.booking_status as enum ('pending', 'confirmed', 'completed', 'no_show', 'cancelled');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  phone text,
  role public.user_role not null default 'customer',
  created_at timestamptz not null default now()
);

create table public.barbers (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  title text not null,
  bio text not null default '',
  is_active boolean not null default true,
  sort_order integer not null default 0
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  duration_min integer not null check (duration_min between 15 and 240 and duration_min % 15 = 0),
  price_cents integer not null check (price_cents > 0),
  is_active boolean not null default true,
  sort_order integer not null default 0
);

create table public.barber_services (
  barber_id uuid not null references public.barbers (id) on delete cascade,
  service_id uuid not null references public.services (id) on delete cascade,
  primary key (barber_id, service_id)
);

create table public.working_hours (
  id bigint generated always as identity primary key,
  barber_id uuid not null references public.barbers (id) on delete cascade,
  weekday smallint not null check (weekday between 0 and 6),
  start_time time not null,
  end_time time not null,
  check (start_time < end_time),
  unique (barber_id, weekday)
);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles (id) on delete cascade,
  barber_id uuid not null references public.barbers (id),
  service_id uuid not null references public.services (id),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status public.booking_status not null default 'pending',
  price_cents integer not null check (price_cents > 0),
  hold_expires_at timestamptz,
  stripe_checkout_session_id text unique,
  stripe_payment_intent_id text,
  refunded_at timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  check (starts_at < ends_at),
  constraint bookings_no_overlap exclude using gist (
    barber_id with =,
    tstzrange(starts_at, ends_at) with &&
  ) where (status in ('pending', 'confirmed'))
);

create index bookings_customer_starts_idx on public.bookings (customer_id, starts_at desc);

create index bookings_starts_idx on public.bookings (starts_at);

create table public.stripe_events (
  id text primary key,
  type text not null,
  processed_at timestamptz not null default now()
);

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.barbers enable row level security;
alter table public.services enable row level security;
alter table public.barber_services enable row level security;
alter table public.working_hours enable row level security;
alter table public.bookings enable row level security;
alter table public.stripe_events enable row level security;

create policy "Profiles: read own, admin reads all"
on public.profiles for select to authenticated
using (id = (select auth.uid()) or (select public.is_admin()));

create policy "Profiles: update own"
on public.profiles for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

revoke insert, update, delete on public.profiles from anon, authenticated;

grant update (full_name, phone) on public.profiles to authenticated;

create policy "Barbers: public read of active"
on public.barbers for select to anon, authenticated
using (is_active or (select public.is_admin()));

create policy "Barbers: admin writes"
on public.barbers for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "Services: public read of active"
on public.services for select to anon, authenticated
using (is_active or (select public.is_admin()));

create policy "Services: admin writes"
on public.services for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "Barber services: public read"
on public.barber_services for select to anon, authenticated
using (true);

create policy "Barber services: admin writes"
on public.barber_services for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "Working hours: public read"
on public.working_hours for select to anon, authenticated
using (true);

create policy "Working hours: admin writes"
on public.working_hours for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "Bookings: customer reads own, admin reads all"
on public.bookings for select to authenticated
using (customer_id = (select auth.uid()) or (select public.is_admin()));

create policy "Bookings: admin updates status"
on public.bookings for update to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

revoke insert, update, delete on public.bookings from anon, authenticated;

grant update (status) on public.bookings to authenticated;

revoke all on public.stripe_events from anon, authenticated;

create function public.get_available_slots(
  p_service_id uuid,
  p_date date,
  p_barber_id uuid default null
)
returns table (barber_id uuid, starts_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  with service as (
    select make_interval(mins => s.duration_min) as duration
    from public.services s
    where s.id = p_service_id and s.is_active
  ),
  candidates as (
    select
      b.id as barber_id,
      (p_date + wh.start_time) at time zone 'America/New_York' as day_start,
      (p_date + wh.end_time) at time zone 'America/New_York' as day_end
    from public.barbers b
    join public.barber_services bs on bs.barber_id = b.id and bs.service_id = p_service_id
    join public.working_hours wh on wh.barber_id = b.id
      and wh.weekday = extract(dow from p_date)
    where b.is_active
      and (p_barber_id is null or b.id = p_barber_id)
  ),
  slots as (
    select c.barber_id, slot as starts_at, slot + service.duration as ends_at
    from candidates c
    cross join service
    cross join lateral generate_series(
      c.day_start,
      c.day_end - service.duration,
      interval '15 minutes'
    ) as slot
  )
  select s.barber_id, s.starts_at
  from slots s
  where s.starts_at >= now() + interval '30 minutes'
    and p_date <= (now() at time zone 'America/New_York')::date + 30
    and not exists (
      select 1 from public.bookings bk
      where bk.barber_id = s.barber_id
        and tstzrange(bk.starts_at, bk.ends_at) && tstzrange(s.starts_at, s.ends_at)
        and (
          bk.status = 'confirmed'
          or (bk.status = 'pending' and bk.hold_expires_at > now())
        )
    )
  order by s.starts_at, s.barber_id;
$$;

create function public.create_booking(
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
        v_service.price_cents, now() + interval '30 minutes'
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

revoke execute on function public.get_available_slots(uuid, date, uuid) from public;
grant execute on function public.get_available_slots(uuid, date, uuid) to anon, authenticated;

revoke execute on function public.create_booking(uuid, timestamptz, uuid) from public, anon;
grant execute on function public.create_booking(uuid, timestamptz, uuid) to authenticated;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

alter publication supabase_realtime add table public.bookings;
