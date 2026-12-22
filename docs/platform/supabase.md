# Supabase clients (`src/lib/supabase`)

How the app talks to Supabase. Which client to use depends on where the code runs and whose rights it needs.

| Client | File | Key | Use |
| --- | --- | --- | --- |
| Server | `server.ts` | Publishable + session cookies | Server Components, actions, route handlers acting as the signed-in user; RLS applies |
| Public | `public.ts` | Publishable, no session | Data that is the same for everyone (catalog) inside `use cache` |
| Admin | `admin.ts` | Secret | Server-only code that must bypass RLS: booking reads and writes for payments and the Stripe webhook ([payments](../modules/payments.md)), the daily [demo reset](../modules/demo.md). `scripts/demo-reset.mts` runs outside Next.js and creates its own secret-key client |
| Browser | `client.ts` | Publishable + session cookies | Client Components: free times in the booking flow, Realtime in the admin schedule |

## Rules

- `server.ts` awaits `cookies()` and then `io()` before creating the client. With Partial Prefetching, cookies can resolve during a runtime prerender, and Supabase reads the current time when it loads the session; `io()` keeps that read at request time.
- Server-only modules import `server-only`, so the secret key cannot reach a client bundle.
- `env.ts` fails fast when a public variable is missing. Variables are listed in `.env.example`.
- `database.types.ts` is generated from the linked project with `pnpm db:types`; do not edit it by hand.

## Related

- [database/public.md](../database/public.md)
- [modules/auth.md](../modules/auth.md)
- [architecture.md](../architecture.md)

<!--
sources: [src/lib/supabase/**]
-->
