# Corvane Barber Co.: Online Booking with Payments

A full-stack booking app for a fictional Brooklyn barbershop. Customers pick a service, a barber and a free time slot, pay with Stripe and manage or cancel their visits; the shop sees the day's schedule update in real time.

**Live demo:** https://corvane-booking.vercel.app. Use **Continue as demo customer** or **Continue as demo admin** on the sign-in page. Pay with the Stripe test card `4242 4242 4242 4242`, any future date and any CVC.

> Corvane is a fictional brand. Payments run in Stripe test mode, so no real money moves. Demo data resets every day.

![Home page](docs/screenshots/home.png)

## Features

**Booking**
- Service → barber (or "any barber") → date → time, with a live summary
- The calendar disables days the chosen barbers don't work; free times come from a Postgres function
- The selection lives in the URL, so it survives a reload and the trip through sign-in
- Times shown in the shop's time zone (New York), whatever the visitor's own

**Payments (Stripe)**
- Hosted Stripe Checkout with the price taken from the database, never from the browser
- A booking is confirmed by the signed `checkout.session.completed` webhook (and by the success page as a fallback), processed idempotently by event id
- The slot is held for the customer while they pay; an unpaid hold expires and frees the slot
- "Pay now" resumes an unfinished payment; cancelling more than 24 hours ahead refunds the full amount automatically
- If a payment ever arrives after the slot was given away, it is refunded automatically

**Accounts**
- Email and password sign-up and sign-in (Supabase Auth), session in cookies
- My bookings: upcoming and past, statuses, pay, cancel with refund

**Admin**
- Day schedule per barber with shifts, bookings coloured by status, and daily stats (bookings, revenue, no-shows, chair utilization)
- Updates live through Supabase Realtime when a customer books, pays or cancels
- Mark started visits as completed or no-show

**Also**
- Dark and light theme, responsive down to small phones
- UI kit with a development-only showcase (`/kit`)
- A daily Vercel Cron job resets the demo accounts and regenerates realistic bookings

## How the backend works

**Double booking is impossible at the database level.** An exclusion constraint on `(barber_id, tstzrange(starts_at, ends_at))` rejects any overlapping active booking, so two customers clicking the same slot at the same moment can't both get it.

**Row Level Security decides who sees what.** Customers read only their own bookings; admins read all. Nobody can insert a booking or change its status directly:
- bookings are created by `create_booking()`, which takes the price and duration from the database, checks the barber's shift, the 15-minute grid and the booking window, and limits each customer to three unpaid holds;
- admins mark visits through `mark_booking()`, which allows only "confirmed → completed / no-show" after the visit has started;
- payment updates are written by the server after Stripe confirms them.

**Stripe webhooks are verified and idempotent.** The handler checks the signature against the raw body, skips events it has already processed, and returns an error (so Stripe retries) if a database write fails.

| Request | What happens |
|---|---|
| Customer picks a time | `create_booking()` inserts a `pending` booking with a 35-minute hold |
| Customer is sent to Stripe | Checkout Session for the database price, expires in 30 minutes |
| `checkout.session.completed` | Booking becomes `confirmed` |
| `checkout.session.expired` | Booking becomes `cancelled`, the slot is free again |
| Cancel ≥ 24 h before the visit | Full refund through the Stripe API, booking `cancelled` |
| `charge.refunded` | Refund recorded (also covers refunds made in the Stripe Dashboard) |

## Screenshots

| Booking | Admin schedule |
|---|---|
| ![Booking](docs/screenshots/booking.png) | ![Admin schedule](docs/screenshots/admin.png) |

| My bookings | Dark theme |
|---|---|
| ![My bookings](docs/screenshots/account.png) | ![Dark theme](docs/screenshots/dark.png) |

<p align="center"><img src="docs/screenshots/mobile.png" alt="Mobile layout" width="300" /></p>

## Tech stack

| | |
|---|---|
| Framework | Next.js 16 (App Router, Cache Components, Server Actions), React 19, TypeScript |
| Styling | Tailwind CSS v4 with design tokens, light and dark themes |
| Database | Supabase Postgres: migrations in SQL, Row Level Security, database functions, Realtime |
| Auth | Supabase Auth with `@supabase/ssr` (cookie sessions, refreshed in the Next.js proxy) |
| Payments | Stripe Checkout, webhooks, refunds (test mode) |
| Forms | Server Actions with `useActionState` and Zod validation |
| Quality | Biome, Vitest, database tests on PGlite (Postgres in WebAssembly), GitHub Actions CI |
| Hosting | Vercel (with Vercel Cron), Supabase Free |

## Tests

```bash
pnpm test
```

45 tests: unit tests for pure logic, and database tests that apply every migration to an in-memory PostgreSQL (PGlite) and check RLS, double-booking protection, holds and admin rights. They need no Docker, no network and no secrets, so they run in CI on every push.

## Run locally

Requirements: Node.js 24, pnpm, a Supabase project and a Stripe account in test mode.

```bash
pnpm install
cp .env.example .env.local   # fill in the keys
pnpm dlx supabase link --project-ref <your-project-ref>
pnpm dlx supabase db push --remote --include-seed
pnpm demo:reset              # demo accounts and bookings
pnpm dev
```

Forward Stripe test events to the local webhook in a second terminal:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

The UI kit showcase is at http://localhost:3000/kit (development only).

## Documentation

Architecture, modules, database schema and decisions: start with [docs/README.md](docs/README.md).
