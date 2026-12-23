# Demo data (`src/features/demo`)

Keeps the public demo usable: resets the demo accounts and fills the schedule with realistic bookings every day.

## How it works

`resetDemo(client, now)` takes a Supabase client with the secret key and:

1. Creates or updates the demo customer and demo admin from `src/features/auth/demo-accounts.ts`: confirmed email, password, name and role.
2. Makes sure no profile except the demo admin has the `admin` role (in case someone changed the demo admin's email), then creates the six guest customers (`guest.1…6@corvane-demo.com`, random passwords) or refreshes their name and confirmed email. Users are read page by page.
3. Deletes the generated bookings (those without a Checkout Session) of the guests and both demo accounts, so bookings a visitor paid for or is paying for with the shared demo customer stay. Cancels every expired `pending` hold, including visitors'.
4. Generates bookings for the 3 days before and 6 days after today (shop time): for each shift of an active barber it walks the day in steps, placing a random service the barber performs that still fits the shift, or skipping ahead. Past days are dense (probability 0.6, gaps of 15–45 minutes) so the admin stats look real; today and later days are light (probability 0.35, gaps of 45–90 minutes) so visitors still find free times for long services. Times that overlap a remaining booking (for example a visitor's) are skipped. Bookings that have already ended become `completed` (or `no_show` with probability 0.1); the rest are `confirmed`. The random generator is seeded with the shop date; runs at different times of the same day can still differ, because past and future bookings use different draws.
5. Gives the demo customer one past completed visit.
6. Inserts the bookings one by one; a conflict with a real visitor's booking (exclusion violation `23P01`) is skipped, any other error stops the run.

It returns `{ guests, bookings, skipped }`. Visitors' accounts and live bookings are not touched. The run is not atomic and not locked: two overlapping runs can duplicate past bookings until the next run. The module uses relative imports with `.ts` extensions, so it runs both inside Next.js and directly in Node.

## Entry points

| Entry | How |
| --- | --- |
| `GET /api/cron/reset-demo` | Requires `Authorization: Bearer <CRON_SECRET>`, otherwise 401. Called daily by Vercel Cron (`vercel.json`, `0 9 * * *` UTC; on Hobby Vercel may run it any time within that hour). The daily request also keeps the Supabase Free project from pausing. |
| `pnpm demo:reset` | Runs `scripts/demo-reset.mts` with `.env.local` |

## Related

- [auth.md](auth.md), [admin.md](admin.md)
- [database/public.md](../database/public.md)
- [decisions/0001-supabase-stripe-vercel.md](../decisions/0001-supabase-stripe-vercel.md)

<!--
sources: [src/features/demo/**, src/app/api/cron/**, scripts/demo-reset.mts, vercel.json]
-->
