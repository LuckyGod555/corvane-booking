# Account (`src/features/account`)

The customer's own bookings at `/account`.

## How it works

- `AccountBookings` calls `requireUser`, then `getMyBookings(user.id)`, which selects the user's bookings with the service and barber names. The query filters by `customer_id` because RLS alone would give an admin every customer's bookings; for customers RLS enforces the same rule in the database.
- Upcoming = `pending` or `confirmed` and not yet ended, soonest first. Everything else is under "Past & cancelled" (`?tab=past`), newest first.
- `BookingCard` shows date and time in shop time (ET), service, barber, status badge and price. Status labels and tones live in `src/features/booking/status.ts`.

## Known gaps

- Cancelling with a refund is `Planned` (payments).

## Related

- [auth.md](auth.md)
- [database/public.md](../database/public.md)

<!--
sources: [src/features/account/**, src/features/booking/status.ts, src/app/(site)/account/**]
-->
