# Testing and CI

Automated checks: unit tests for pure logic, database tests that run every migration in an in-memory PostgreSQL, and a GitHub Actions workflow.

## How it works

- **Runner.** Vitest (`vitest.config.mts`): Node environment, `@/` paths from `tsconfig.json`, files `src/**/*.test.ts` and `supabase/tests/**/*.test.ts`. `pnpm test` runs once, `pnpm test:watch` watches. Tests need no environment variables and no network.
- **Unit tests** sit next to the code they test:

  | File | Covers |
  | --- | --- |
  | `src/features/auth/safe-next.test.ts` | Open-redirect guard |
  | `src/features/booking/status.test.ts` | `displayStatus` and status labels |
  | `src/features/booking/dates.test.ts` | Bookable range in shop time, weekday of a date, upcoming working dates, even spreading of a list |
  | `src/lib/format.test.ts` | Prices, durations, New York time in winter and summer |

- **Database tests** (`supabase/tests/`). `harness.ts` starts PGlite (PostgreSQL compiled to WebAssembly, with `btree_gist`), creates stand-ins for what Supabase provides (`auth` schema and `auth.users`, `auth.uid()` read from a session setting, the `anon` and `authenticated` roles, the `supabase_realtime` publication), then applies every file in `supabase/migrations` in order and `supabase/seed.sql`. `as(user, sql)` runs a query as that user (or as `anon`), so RLS and grants apply. `database.test.ts` covers:
  - access: profile creation, public catalog, no self-promotion to admin, no catalog writes for customers or admins, `stripe_events` closed;
  - booking: slots only from barbers who perform the service, closed Monday, sign-in required, double booking rejected and "any barber" falling through, overlap / off-grid / after-closing rejected, booked times hidden, customers see only their bookings (admins all, anonymous none), no direct inserts or status updates, the exclusion constraint itself, release of an expired hold, the three-hold limit;
  - `mark_booking`: role check, allowed statuses, only after the start, once, and no direct updates for admins.

  The stand-ins do not reproduce Supabase Auth, PostgREST or Realtime; those are checked in the browser.
- **CI** (`.github/workflows/ci.yml`) on every pull request and on push to `main`, Node 24: `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm next typegen` (route types for `PageProps`), `pnpm exec tsc --noEmit`, `pnpm test`. The production build is not part of CI: it prerenders the catalog from Supabase and therefore needs the project's keys; it runs on Vercel. Docs Verify has its own workflow.

## Related

- [database/public.md](../database/public.md)
- [modules/auth.md](../modules/auth.md), [modules/booking.md](../modules/booking.md)

<!--
sources: [vitest.config.mts, supabase/tests/**, .github/workflows/ci.yml, src/**/*.test.ts]
-->
