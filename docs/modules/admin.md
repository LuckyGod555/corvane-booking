# Admin (`src/features/admin`)

Admin view at `/admin`.

## How it works

`UpcomingBookings` calls `requireAdmin`, then lists `pending` (hold still active) and `confirmed` bookings that have not ended (filtered in the query, at most 100), across all customers and barbers, with the customer's name. Admins can read every booking and profile through RLS.

## Known gaps

- `Planned`: day schedule per barber with Supabase Realtime updates, marking bookings completed or no-show.

## Related

- [auth.md](auth.md)
- [database/public.md](../database/public.md)

<!--
sources: [src/features/admin/**, src/app/(site)/admin/**]
-->
