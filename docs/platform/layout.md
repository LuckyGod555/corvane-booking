# Site layout (`src/components/layout`)

Header and footer for every page in `src/app/(site)/`.

## How it works

- `SiteHeader` is sticky. On desktop: logo, links to the home page anchors, theme toggle, "Sign in", "Book now". Below `md` the links and "Sign in" move into `MobileMenu`, a client component that opens a panel under the header. Below 420 px the logo shows only "Corvane".
- `SiteFooter` shows the demo notice (fictional brand, Stripe test mode), address, phone and opening hours from `src/lib/site.ts`.
- Navigation items are defined once in `nav-links.ts`.

## Known gaps

- "Sign in" is a plain link; showing the signed-in user is `Planned` with auth.

## Related

- [ui-kit.md](ui-kit.md)
- [modules/home.md](../modules/home.md)

<!--
sources: [src/components/layout/**]
-->
