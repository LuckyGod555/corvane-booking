# Auth (`src/features/auth`)

Sign-in, sign-up, demo accounts, sign-out and the current-user helpers that every protected page uses. Built on Supabase Auth with the session in cookies.

## How it works

1. **Session.** `src/proxy.ts` runs on every page request, refreshes the Supabase session cookies and redirects visitors without a session from `/account` and `/admin` to `/login?next=<path>`. This is an optimistic check only.
2. **Authorization.** Feature components that protected pages render inside a `<Suspense>` boundary call `requireUser(next)` or `requireAdmin(next)` from `session.ts`. `getCurrentUser()` verifies the JWT with `supabase.auth.getClaims()` and reads `full_name` and `role` from `profiles`; it is wrapped in React `cache`, so one request reads the session once. `requireAdmin` sends non-admins to `/account`. Data access is enforced again by RLS ([database](../database/public.md#access-row-level-security)).
3. **Sign in / sign up.** Server actions in `actions.ts` validate input with Zod (`schemas.ts`), call `signInWithPassword` or `signUp` (with `full_name` in user metadata, which the `handle_new_user` trigger copies into `profiles`), and redirect to `next`. Email confirmation is off in the Supabase project, so sign-up signs the user in immediately. Errors come back as form state: validation errors next to the fields, other errors (wrong password, existing account) in an alert above the form; name and email are kept.
4. **Demo accounts.** `demo-accounts.ts` holds the public credentials of a demo customer and a demo admin. "Continue as demo …" signs in with them and redirects to `next` when the login page has one; otherwise the customer lands on `/account` and the admin on `/admin`. The daily [demo reset](demo.md) (and `pnpm demo:reset`) creates or resets both users and their roles.
5. **Redirect target.** The login page passes `next` to the forms only when the URL has it. `safeNext` accepts only same-site paths: starting with `/`, not with `//`, and without `\` (browsers treat it as `/`). Anything else becomes `/account`.
6. **Header.** `UserNav` (desktop) and `MobileUserLinks` (mobile menu) show "Sign in" or the account menu: name and email (mobile: email only), "My bookings", "Admin" for admins, "Sign out".

## Structure

| File | Role |
| --- | --- |
| `session.ts` | `getCurrentUser`, `requireUser`, `requireAdmin` (server only) |
| `actions.ts` | `signIn`, `signUp`, `signInAsDemo`, `signOut` server actions |
| `schemas.ts` | Zod schemas and the form state type |
| `safe-next.ts` | Open-redirect guard for `next` |
| `demo-accounts.ts` | Demo credentials |
| `auth-panel.tsx` | `/login` content: tabs, forms, demo card |
| `sign-in-form.tsx`, `sign-up-form.tsx` | Client forms on `useActionState` |
| `demo-sign-in.tsx` | Demo buttons |
| `user-nav.tsx`, `mobile-user-links.tsx` | Header account UI |

Route: `src/app/(site)/login/page.tsx` (`?mode=signup`, `?next=`, `?error=demo`).

## Known gaps

- Demo credentials are public. A visitor can change the demo password or email through the Supabase API; the next daily [reset](demo.md) restores the password, recreates the demo admin if its email changed and removes the admin role from any other account. As demo admin a visitor can read all profiles and bookings and mark started visits, but cannot change other data ([database](../database/public.md#access-row-level-security)).
- No password reset or OAuth providers.
- A signed-in user who opens `/login` still sees the forms.

## Related

- [platform/supabase.md](../platform/supabase.md)
- [database/public.md](../database/public.md)
- [account.md](account.md), [admin.md](admin.md)

<!--
sources: [src/features/auth/**, src/proxy.ts, src/app/(site)/login/**]
-->
