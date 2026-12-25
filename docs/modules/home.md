# Home (`src/features/home`)

The public landing page of the barbershop at `/`. It sells the shop and sends visitors to booking.

## How it works

The page (`src/app/(site)/page.tsx`) stacks five sections, top to bottom:

| Section | Anchor | Content |
| --- | --- | --- |
| Hero | — | Headline, calls to action, the quick booking card |
| Services | `#services` | Service cards with price and duration; each links to `/book?service=<slug>` |
| Barbers | `#barbers` | Barber avatars, titles and short bios |
| How it works | — | Three booking steps |
| Visit | `#visit` | Address, phone, opening hours from `src/lib/site.ts` |

The header navigation links to the three anchors.

### Quick booking card

The card in the hero offers real free times for one featured service:

1. `QuickBooking` takes the service with the slug `skin-fade` (or the first one in the catalog) and the first barber who performs it. This part is in the static shell; without a service or a barber the card is not rendered.
2. `QuickBookingTimes` streams in under `<Suspense>` on every request (`connection()`). It calls `get_available_slots` with the anonymous key for the barber's next working days, one by one, and stops at the first day with free times. It checks at most 5 working days.
3. `QuickBookingPicker` (client) shows up to 6 times spread evenly over that day. The first is selected; a click selects another. "Book <time>" opens `/book` with `service`, `barber`, `date` and `time` filled in, "See all" opens the same day without a time.

If the request fails or none of the checked days has free times, the card shows a "Choose a time" link to `/book` with the service and the barber selected. A time taken after the page was loaded is not selectable on `/book`, which loads the free times again.

## Structure

| File | Role |
| --- | --- |
| `hero.tsx` | Hero section; takes the `catalog` as a prop |
| `quick-booking.tsx` | Quick booking card: featured service and barber, loading skeleton |
| `quick-booking-times.tsx` | Finds the nearest day with free times on the server |
| `quick-booking-picker.tsx` | Client time picker with the link to `/book` |
| `services-section.tsx` | Service grid; takes `services` as a prop |
| `barbers-section.tsx` | Barber grid; takes `barbers` as a prop |
| `steps-section.tsx` | "How it works" |
| `visit-section.tsx` | Address and opening hours |
| `section-heading.tsx` | Eyebrow, title and description shared by the sections |

## Data

Services and barbers come from the [catalog](catalog.md) (`getCatalog()`, cached). The free times in the hero come from the `get_available_slots` [database function](../database/public.md#functions) and are not cached. The rating line is static marketing copy.

## Known gaps

- "How it works" promises a confirmation email; emails are `Planned`.

## Related

- [catalog.md](catalog.md), [booking.md](booking.md)
- [platform/layout.md](../platform/layout.md)
- [platform/ui-kit.md](../platform/ui-kit.md)

<!--
sources: [src/features/home/**, src/app/(site)/page.tsx]
-->
