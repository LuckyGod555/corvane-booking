# Corvane Barber Co. — documentation

Online booking for a fictional barbershop, built as a portfolio project. Customers pick a service, a barber and a free time slot, pay with Stripe (test mode) and manage their visits; an admin sees the day's schedule. Stack: Next.js 16 (App Router, Cache Components), TypeScript, Tailwind CSS v4, Supabase (Postgres, Auth, RLS), Stripe, Resend; hosted on Vercel.

## State of the documentation

The project is being built. Implemented: theme, UI kit, public layout, home page with the catalog from the database, sign-in and sign-up with demo accounts, the booking flow with Stripe Checkout (test mode), webhook confirmation, pay-later and cancellation with refunds, the customer bookings list, the admin day schedule with live updates and the daily demo reset. Confirmation emails are `Planned` — see the module index.

## Reading order

1. This file — rules and where every fact lives.
2. [architecture.md](architecture.md) — layers, rendering model, conventions.
3. [modules/README.md](modules/README.md) — product modules.
4. [platform/README.md](platform/README.md) — shared code under the modules.
5. [database/public.md](database/public.md) — database schema and access rules.

## Map

| Path | What |
| --- | --- |
| `src/app/` | Routes only: layouts and pages stay thin and compose feature components |
| `src/features/<module>/` | Feature code of one product module |
| `src/components/ui/` | UI kit (shared components) |
| `src/components/layout/` | Site header, footer, navigation |
| `src/lib/` | Small shared helpers, site constants, Supabase clients |
| `src/proxy.ts` | Session refresh and optimistic route protection |
| `scripts/` | Maintenance scripts (`pnpm demo:reset`) |
| `vercel.json` | Vercel Cron schedule |
| `supabase/` | SQL migrations, seed data, database tests (`tests/`) and Supabase CLI config (`config.jsonc`, local development only) |
| `docs/` | This documentation; `docs/screenshots/` holds the README images |

## Where each fact lives

| Fact | Home |
| --- | --- |
| Environment variables | `.env.example`, each variable with a `# required: yes\|no` comment |
| Layers, rendering, code conventions | [architecture.md](architecture.md) |
| Tables, columns, constraints, RLS, database functions | [database/public.md](database/public.md) |
| Behaviour of a product module | `docs/modules/<module>.md` |
| Shared code (UI kit, theme, layout) | `docs/platform/<part>.md` |
| Accepted significant decisions | `docs/decisions/NNNN-title.md` |
| Brand data (address, hours, time zone) | `src/lib/site.ts` |

## Rules

- **Code style.** Biome is the only linter and formatter (`pnpm lint`, `pnpm format`). Components are `export default function Name({...}: Props)`, handlers are arrow functions named `handle*`, callback props `on*`. No trailing commas. No comments in code. Screens are built only from UI kit components and theme tokens; a new variant goes into the kit and the `/kit` showcase first.
- **Checks before a change is done.** `pnpm lint`, `pnpm test`, `pnpm build`, the change checked in a browser (light and dark theme, mobile width), `node docs/verify.mjs` passes.
- **Version.** `version` in `package.json` changes once per release, in the change that lands on `main`, following semver (`fix` → patch, `feat` → minor, breaking → major). The release commit is tagged `vX.Y.Z`. Regular commits and pull requests do not touch it.
- **Secrets.** Keys for Supabase, Stripe and Resend and the webhook secret live only in `.env.local` and in Vercel project settings. They never go into git, docs or the README.
- **Commits.** No AI or agent signatures in commits, pull requests or code: no `Co-Authored-By` trailers, no "Generated with" lines.
- **Docs gate.** Docs Verify (`docs/verify.mjs`) runs in the `pre-commit` hook and in CI. When code changes, update the docs that describe it, then record the review with `node docs/verify.mjs --accept <doc>` and commit `docs/verify.lock.json` together with the code. `git commit --no-verify` is not used.

<!--
coverage: [src/**, supabase/migrations/**, supabase/seed.sql]
ignore: [src/app/**]
-->
