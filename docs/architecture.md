# Architecture

## Layers

| Layer | Path | Rule |
| --- | --- | --- |
| Routes | `src/app/` | Thin: read params, check access, compose feature components |
| Features | `src/features/<module>/` | Everything one product module needs: components, data access, actions. `src/features/kit/` is the dev-only kit showcase, documented with the [UI kit](platform/ui-kit.md) |
| UI kit | `src/components/ui/` | Generic components with no product knowledge |
| Layout | `src/components/layout/` | Site chrome shared by every public page |
| Helpers | `src/lib/` | Formatting, class names, site constants, [Supabase clients](platform/supabase.md) |
| Proxy | `src/proxy.ts` | Refreshes the session cookies; optimistic redirect of protected routes. Not run for `/api/*` |
| API | `src/app/api/` | Route handlers for external callers: Stripe webhook, Vercel Cron |

A feature may import the kit, layout and helpers; the kit imports only helpers. The site header is the one place where layout imports a feature: it renders the account slot from auth. Features may import `requireUser`/`requireAdmin` from auth, the catalog types and the booking status labels; otherwise they do not import each other's internals.

## Route structure

- `src/app/(site)/` — route group for public pages with the site header and footer.
- `src/app/kit/` — plain segment outside the group, without header and footer: the UI kit showcase, rendered in development only (`notFound()` in production).

## Rendering model

Cache Components and Partial Prefetching are enabled (`next.config.ts`). Every route is prerendered into a static shell:

- Static content and data that is the same for every visitor (catalog) are part of the shell.
- Anything that depends on the request (session cookies, the current time) must sit inside a `<Suspense>` boundary, otherwise the build and the dev overlay report a blocking route. Code that reads the current time after cookies calls `await connection()` or `await io()` first. "Today" for booking is computed on the server in the shop's time zone after `connection()` (`shopDateRange`).
- With Cache Components, Next.js keeps up to 3 visited routes alive with React `<Activity>` instead of unmounting them, so client state survives navigation. Components that initialise state from the URL re-sync it when the URL changes from outside (the booking wizard watches `useSearchParams()`), and transient UI resets itself (the account menu closes when one of its links is clicked).

## Theme

Colours are semantic tokens (CSS variables in `src/app/globals.css`) with light and dark values, exposed to Tailwind as `bg-surface`, `text-muted`, `bg-accent` and so on. Dark mode is the `.dark` class set by `next-themes`. Screens and kit components never use raw palette colours. Details: [platform/ui-kit.md](platform/ui-kit.md).

## Time zone

The shop is in `America/New_York` (`site.timeZone` in `src/lib/site.ts`). Dates passed between components are `yyyy-MM-dd` strings, so a browser in another time zone does not shift the selected day.

## Conventions

- Class names are joined with `cn()` (`clsx` + `tailwind-merge`), so a `className` passed to a kit component that accepts one overrides its defaults. `Select` applies `className` to its wrapper; `Field`, `Dialog`, `Stepper`, `Tabs`, `OptionCard` and `ChoiceChip` take no `className`.
- Shop dates and times are formatted in the shop time zone with `formatShopDate` and `formatShopTime`.
- Prices are integer cents and formatted with `formatPrice`; durations are minutes and formatted with `formatDuration` (`src/lib/format.ts`).

## Related

- [modules/README.md](modules/README.md)
- [platform/README.md](platform/README.md)
- [decisions/0001-supabase-stripe-vercel.md](decisions/0001-supabase-stripe-vercel.md)

<!--
sources: [next.config.ts, src/lib/**, src/app/layout.tsx, src/app/(site)/layout.tsx, src/app/kit/**]
-->
