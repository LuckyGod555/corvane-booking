# Account (`src/features/account`)

The customer's own bookings at `/account`.

## How it works

- `AccountBookings` calls `requireUser`, then `getMyBookings(user.id, now)`, which selects the user's bookings with the service and barber names. The query filters by `customer_id` because RLS alone would give an admin every customer's bookings; for customers RLS enforces the same rule in the database.
- Statuses are shown through `displayStatus` ([booking](booking.md)): a `pending` booking whose hold has passed is "Hold expired".
- Upcoming = `pending` (hold still active) or `confirmed`, and not yet ended, soonest first. Everything else is under "Past & cancelled" (`?tab=past`), newest first.
- `BookingCard` shows date and time in shop time (ET), service, barber, status badge and price. Status labels and tones live in `src/features/booking/status.ts`.

## Actions

Active bookings (`pending` with a live hold, `confirmed`) show actions from [payments](payments.md): "Pay now" for `pending`, "Cancel" with a confirmation dialog. A `confirmed` booking can be cancelled until 24 hours before the start; after that the card shows "Free cancellation has ended". Refunded bookings carry a "Refunded" badge. `?payment=cancelled` (the Checkout back link) shows a notice.

## Related

- [auth.md](auth.md), [booking.md](booking.md), [payments.md](payments.md)
- [database/public.md](../database/public.md)

<!--
sources: [src/features/account/**, src/features/booking/status.ts, src/app/(site)/account/**]
-->
