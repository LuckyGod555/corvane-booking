# Site layout (`src/components/layout`)

Header and footer for every page in `src/app/(site)/`.

## How it works

- `SiteHeader` is sticky. On desktop: logo, links to the home page anchors, theme toggle, the account slot (`UserNav` from [auth](../modules/auth.md), streamed in `<Suspense>`), "Book now". Below `md` the links move into `MobileMenu`, a client component that opens a panel under the header; its account part (`MobileUserLinks`) is passed in as children from the server. Below 420 px the logo shows only "Corvane".
- `SiteFooter` shows the demo notice (fictional brand, Stripe test mode), address, phone and opening hours from `src/lib/site.ts`.
- Navigation items are defined once in `nav-links.ts`.

## Related

- [ui-kit.md](ui-kit.md)
- [modules/home.md](../modules/home.md)

<!--
sources: [src/components/layout/**]
-->
