# 0001. Supabase, Stripe Checkout and Vercel on free tiers

## Context

The project is a public portfolio demo that must show a real backend (database, auth, access control, payments, webhooks) and run for free.

## Decision

- **Supabase** (Free) for Postgres, Auth, Row Level Security and Realtime. Access rules live in the database as RLS policies; bookings are created only through a `security definer` function that takes prices and durations from the database.
- **Double booking** is prevented by a Postgres exclusion constraint on `(barber_id, tstzrange(starts_at, ends_at))` for active bookings.
- **Stripe Checkout** (hosted page) in test mode. A booking is confirmed only by the signed `checkout.session.completed` webhook, processed idempotently by event id.
- **Resend** for emails. Without an own domain it delivers only to the account owner, so the account page also shows a preview of each email.
- **Vercel** (Hobby) hosts the app; a daily Vercel Cron resets demo data and keeps the Supabase project from being paused for inactivity.

## Consequences

- No Docker locally: migrations in `supabase/migrations` are applied to the cloud project with the Supabase CLI.
- Supabase's built-in email is limited to project members, so sign-up does not require email confirmation.
- Free tiers forbid commercial use; the project is a demo.
