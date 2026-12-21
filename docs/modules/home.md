# Home (`src/features/home`)

The public landing page of the barbershop at `/`. It sells the shop and sends visitors to booking.

## How it works

The page (`src/app/(site)/page.tsx`) stacks five sections, top to bottom:

| Section | Anchor | Content |
| --- | --- | --- |
| Hero | — | Headline, calls to action, a static preview of the booking card |
| Services | `#services` | Service cards with price and duration; each links to `/book?service=<id>` |
| Barbers | `#barbers` | Barber avatars, titles and short bios |
| How it works | — | Three booking steps |
| Visit | `#visit` | Address, phone, opening hours from `src/lib/site.ts` |

The header navigation links to the three anchors.

## Structure

| File | Role |
| --- | --- |
| `hero.tsx` | Hero section with the static booking preview (decorative, `aria-hidden`) |
| `services-section.tsx` | Service grid; takes `services` as a prop |
| `barbers-section.tsx` | Barber grid; takes `barbers` as a prop |
| `steps-section.tsx` | "How it works" |
| `visit-section.tsx` | Address and opening hours |
| `section-heading.tsx` | Eyebrow, title and description shared by the sections |

## Data

Services and barbers come from the [catalog](catalog.md). The hero preview and the rating line are static marketing copy.

## Known gaps

- `/book` (linked from the page) and `/login` (linked from the header) do not exist yet (`Planned`).
- The catalog is placeholder data until the database is connected.

## Related

- [catalog.md](catalog.md)
- [platform/layout.md](../platform/layout.md)
- [platform/ui-kit.md](../platform/ui-kit.md)

<!--
sources: [src/features/home/**, src/app/(site)/page.tsx]
-->
