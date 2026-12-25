# Booking (`src/features/booking`)

The booking flow at `/book`: choose a service, a barber or "any barber", a date and a free time, then create a held booking.

## How it works

1. **Page.** `BookingPage` (server, inside `<Suspense>`) reads `searchParams`, waits for `connection()`, loads the cached [catalog](catalog.md) and computes the bookable range in shop time with `shopDateRange` (today … today + 30 days). It renders `BookingWizard` with the URL selection as the initial state.
2. **Wizard.** One page with progressive sections: service → barber (only barbers who perform the service, plus "Any barber") → calendar and times, with a summary card beside it (below it on mobile). Changing an earlier choice clears the chosen time. The selection is mirrored to the URL (`service`, `barber` as slugs, `date`, `time` as ISO) with `history.replaceState`, so it survives a reload and the trip through sign-in. The wizard also watches `useSearchParams()`: when the query changes for another reason than its own write (a link to `/book` or `/book?service=…`), it rebuilds the selection from the new URL. This is needed because Next.js keeps visited pages alive with `<Activity>` and a link to the same page does not remount it.
3. **Calendar.** Days outside the range and weekdays on which none of the relevant barbers works (`weekdays` from the catalog) are disabled.
4. **Free times.** `useSlots` calls the `get_available_slots` database function from the browser with the publishable key (allowed for anonymous users; it returns only `barber_id` and `starts_at`, no booking or customer data). For "any barber" the times of all barbers are merged. Only the latest result is kept; it is tagged with the service, barber, date and a reload counter, so stale responses are ignored and any change fetches again.
5. **Submit.** "Continue to payment" calls the `startBooking` server action:
   - validates the input with Zod;
   - if there is no session, redirects to `/login?next=<current /book URL>`;
   - calls `create_booking` as the signed-in user (price and duration come from the database);
   - on success creates a Stripe Checkout Session and redirects to it ([payments](payments.md)); the booking is `pending` with a 35-minute hold. If the session cannot be created, the hold stays and the customer is told to pay from My bookings, where "Pay now" creates a new session;
   - on failure returns a message: slot taken, 3 active holds, invalid time, inactive service. For a taken slot or an invalid time (for example, the slot moved inside the 30-minute lead time) the chosen time is cleared and the list reloads.
6. **Statuses.** `status.ts` maps database statuses to labels and badge tones. An unpaid booking becomes `cancelled` when its Checkout Session expires (webhook), when the customer cancels it, or when a later `create_booking` overlaps the expired hold. Until then `displayStatus` shows a `pending` booking whose hold has passed (or has no hold time) as "Hold expired".

Database rules behind this flow (slot grid, lead time, hold limit, no overlaps): [database/public.md](../database/public.md#functions).

## Structure

| File | Role |
| --- | --- |
| `booking-page.tsx` | Server entry: params, catalog, date range |
| `booking-wizard.tsx` | Client wizard |
| `booking-summary.tsx` | Summary card and submit button |
| `use-slots.ts` | Loads free times from the database |
| `actions.ts` | `startBooking` server action |
| `dates.ts` | Shop date range, weekday of a `yyyy-MM-dd` date; upcoming working dates and even spreading of times for the [home page card](home.md#quick-booking-card) |
| `status.ts` | Status labels, tones, `displayStatus` |

Route: `src/app/(site)/book/page.tsx`.

## Known gaps

- Free times are loaded when the selection changes, not pushed live.

## Related

- [catalog.md](catalog.md), [auth.md](auth.md), [account.md](account.md)
- [database/public.md](../database/public.md)

<!--
sources: [src/features/booking/**, src/app/(site)/book/**]
-->
