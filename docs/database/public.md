# Schema: public

> Status: Implemented 2026-12-21 — migrations in `supabase/migrations/`, seed in `supabase/seed.sql`, applied to the Supabase project `corvane-booking` (region `us-east-1`). Written by: booking, payments, admin, demo reset. Read by: catalog, booking, account, admin.

Purpose: catalog of services and barbers, barber schedules, customer profiles and bookings, plus processed Stripe events.

| Table | Purpose | Key | Status |
| --- | --- | --- | --- |
| `profiles` | One row per user, created by a trigger on sign-up | `id` | Implemented |
| `barbers` | Barbers shown on the site | `id`, unique `slug` | Implemented |
| `services` | Bookable services with price and duration | `id`, unique `slug` | Implemented |
| `barber_services` | Which barber performs which service | `(barber_id, service_id)` | Implemented |
| `working_hours` | Weekly shift of a barber | `id`, unique `(barber_id, weekday)` | Implemented |
| `bookings` | Appointments and their payment state | `id` | Implemented |
| `stripe_events` | Stripe webhook events already processed | `id` | Implemented |

Enums: `user_role` = `customer` \| `admin`; `booking_status` = `pending` \| `confirmed` \| `completed` \| `no_show` \| `cancelled`.

## public.profiles

| Column | Type | Description |
| --- | --- | --- |
| `id` | `uuid` | Same as `auth.users.id` |
| `full_name` | `text` | From sign-up metadata `full_name`, default `''` |
| `phone` | `text`, null | Optional |
| `role` | `user_role` | Default `customer` |
| `created_at` | `timestamptz` | Default `now()` |

Constraints: PK `id`, FK `id` → `auth.users(id)` ON DELETE CASCADE. Row created by trigger `on_auth_user_created` (`handle_new_user()`).

## public.barbers

| Column | Type | Description |
| --- | --- | --- |
| `id` | `uuid` | Default `gen_random_uuid()` |
| `slug` | `text` | URL-safe id, e.g. `marcus-hale` |
| `name`, `title`, `bio` | `text` | Display data; `bio` default `''` |
| `is_active` | `boolean` | Default `true`; inactive barbers are hidden and not bookable |
| `sort_order` | `integer` | Default `0`; display order and the order "any barber" is assigned in |

Constraints: PK `id`, unique `slug`.

## public.services

| Column | Type | Description |
| --- | --- | --- |
| `id` | `uuid` | Default `gen_random_uuid()` |
| `slug` | `text` | URL-safe id, e.g. `skin-fade` |
| `name`, `description` | `text` | Display data; `description` default `''` |
| `duration_min` | `integer` | Minutes, 15–240, multiple of 15 |
| `price_cents` | `integer` | USD cents, > 0 |
| `is_active` | `boolean` | Default `true` |
| `sort_order` | `integer` | Default `0`; display order |

Constraints: PK `id`, unique `slug`, checks on `duration_min` and `price_cents`.

## public.barber_services

Constraints: PK `(barber_id, service_id)`, FKs to `barbers` and `services` ON DELETE CASCADE; index `(service_id)`.

## public.working_hours

| Column | Type | Description |
| --- | --- | --- |
| `id` | `bigint` | Identity |
| `barber_id` | `uuid` | FK → `barbers(id)` ON DELETE CASCADE |
| `weekday` | `smallint` | 0 = Sunday … 6 = Saturday |
| `start_time`, `end_time` | `time` | Shift in shop local time (`America/New_York`); `start_time < end_time` |

Constraints: PK `id` (identity), unique `(barber_id, weekday)`, checks `weekday` 0–6 and `start_time < end_time`. No row for a weekday means the barber does not work that day.

## public.bookings

| Column | Type | Description |
| --- | --- | --- |
| `id` | `uuid` | Default `gen_random_uuid()` |
| `customer_id` | `uuid` | FK → `profiles(id)` ON DELETE CASCADE |
| `barber_id` | `uuid` | FK → `barbers(id)` |
| `service_id` | `uuid` | FK → `services(id)` |
| `starts_at`, `ends_at` | `timestamptz` | `starts_at < ends_at` |
| `status` | `booking_status` | Default `pending` |
| `price_cents` | `integer` | Copied from the service when booked, > 0 |
| `hold_expires_at` | `timestamptz`, null | End of the 35-minute payment hold of a `pending` booking; cleared on confirmation |
| `stripe_checkout_session_id` | `text`, null | Unique |
| `stripe_payment_intent_id` | `text`, null | Set when paid |
| `refunded_at`, `cancelled_at` | `timestamptz`, null | |
| `created_at` | `timestamptz` | Default `now()` |

Constraints: PK `id`; exclusion constraint `bookings_no_overlap` — no two `pending` or `confirmed` bookings of one barber may overlap in time (`btree_gist`); indexes `(customer_id, starts_at desc)`, `(starts_at)` and `(service_id)`. The table is in the `supabase_realtime` publication.

## public.stripe_events

| Column | Type | Description |
| --- | --- | --- |
| `id` | `text` | Stripe event id |
| `type` | `text` | Stripe event type |
| `processed_at` | `timestamptz` | Default `now()` |

## Access (Row Level Security)

RLS is enabled on every table. `(select auth.uid())` and `(select private.is_admin())` are wrapped in sub-selects so Postgres evaluates them once per query. Clients have no write rights on the catalog tables (`barbers`, `services`, `barber_services`, `working_hours`) and no update rights on `bookings`; the catalog is changed by migrations, bookings by database functions and the server (`20261222140000_admin_rules.sql`).

| Table | anon | authenticated customer | admin |
| --- | --- | --- | --- |
| `profiles` | — | Read and update own row; only `full_name`, `phone` are updatable (column grant) | Read all |
| `barbers`, `services` | Read active | Read active | Read all |
| `barber_services`, `working_hours` | Read | Read | Read |
| `bookings` | — | Read own; no direct insert, update or delete | Read all; status changes only through `mark_booking` |
| `stripe_events` | — | — | — |

The server writes payment fields with the service role key, which bypasses RLS.

## Functions

| Function | Who may call | What it does |
| --- | --- | --- |
| `private.is_admin()` | anon and authenticated have EXECUTE, which the policies need; not callable over the API because `private` is not an exposed schema | `true` if the caller's profile has role `admin`; `false` for anon |
| `get_available_slots(service, date, barber?)` | anon, authenticated | Free start times for an active service on that local date, per active barber who performs it, on a 15-minute grid from the barber's shift start: inside the shift, at least 30 minutes from now, at most 30 days ahead, not overlapping a confirmed booking or an unexpired hold. Returns only `barber_id` and `starts_at` |
| `create_booking(service, starts_at, barber?)` | authenticated | Active service only. Validates the time: minutes on a 15-minute clock grid, at least 30 minutes ahead, at most 30 days ahead, inside the barber's shift and ending on the same local date. Allows at most 3 active holds per customer. Candidate barbers are active and perform the service; with a barber given only that barber is tried, otherwise barbers are tried by `sort_order`. Expired overlapping holds of the candidate are set to `cancelled` with `cancelled_at`, then a `pending` booking is inserted with the service's price and a 35-minute hold (`20261222120000_payment_hold.sql`; the Stripe session lives 30 minutes). Errors: `not_authenticated`, `service_not_found`, `invalid_time`, `too_many_holds`, `slot_unavailable` |
| `mark_booking(booking, status)` | authenticated | Raises `not_authorized` unless the caller is admin and `invalid_status` unless the status is `completed` or `no_show`; updates only a `confirmed` booking whose `starts_at` has passed, otherwise `not_markable` |
| `handle_new_user()` | Trigger only | Creates the profile |

All functions are `security definer` with an empty `search_path`. The Supabase security advisor flags `get_available_slots`, `create_booking` and `mark_booking` as callable `security definer` functions and `stripe_events` as a table with RLS and no policies; all are intentional. It also warns that leaked-password protection is off (an Auth setting; not checked whether the Free plan offers it).

## Seed data

`supabase/seed.sql` adds six services, four barbers, 15 barber–service pairs and 19 weekly shifts within the shop hours (closed on Monday). Shifts start on the hour, so the slot grid and the clock grid match.

## Related

- [decisions/0001-supabase-stripe-vercel.md](../decisions/0001-supabase-stripe-vercel.md)
- [modules/catalog.md](../modules/catalog.md)

<!--
sources: [supabase/migrations/**, supabase/seed.sql]
-->
