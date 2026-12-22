# UI kit and theme (`src/components/ui`)

Generic components and design tokens. Every screen is built from these; new variants are added here and to the `/kit` showcase first.

## Theme

- Tokens are CSS variables in `src/app/globals.css`: `:root` holds light values, `.dark` holds dark values. `@theme inline` maps them to Tailwind colours.
- Token groups, by Tailwind name (CSS variable in brackets where it differs): surfaces `background`, `surface`, `surface-muted`; text `fg` (`--foreground`), `muted` (`--muted-foreground`); lines `border`, `border-strong`, `ring`; actions `primary`, `accent`, `danger`, each with `-hover` and `-fg` (`--*-foreground`); `accent-soft` and `accent-soft-fg`; statuses `success`, `warning`, `danger`, `info`, each with `-soft` and `-soft-fg` for badges and alerts; `overlay`; shadows `shadow-card` and `shadow-pop`.
- Fonts: Inter (`font-sans`) for text, Fraunces (`font-display`) for headings, loaded with `next/font` in `src/app/layout.tsx`.
- `src/components/providers.tsx` wraps the app in `next-themes` (class strategy, system default) and the `sonner` toaster, themed to match.

## Components

| Component | Variants and states |
| --- | --- |
| `Button` | `primary`, `accent`, `secondary`, `ghost`, `danger`; sizes `sm`, `md`, `lg`, `icon`; `loading`, `disabled`, `fullWidth` |
| `ButtonLink` | Same styles on `next/link` |
| `buttonStyles()` | The class builder behind both, for custom triggers |
| `Input`, `Textarea`, `Select` | Default, `invalid`, disabled; `Select` is a native select with a custom chevron |
| `Field` | Label, control, hint or error (`<id>-error` for `aria-describedby`) |
| `Badge` | Tones `neutral`, `accent`, `success`, `warning`, `danger`, `info`; optional dot |
| `Alert` | Tones `info`, `success`, `warning`, `danger`; title and body |
| `Card` | Padded or not |
| `Avatar` | Initials; sizes `sm`, `md`, `lg` |
| `Skeleton`, `Spinner` | Loading states |
| `EmptyState` | Icon, title, description, action |
| `OptionCard` | Radio card (native radio, visually hidden) with media and meta |
| `ChoiceChip` | Radio chip for time slots; checked, disabled (struck through) |
| `Calendar` | Month grid on `yyyy-MM-dd` strings; `minDate`, `maxDate`, `isDateDisabled`; week starts on Sunday |
| `Stepper` | Steps with done, current, upcoming |
| `Tabs` | Link tabs with optional counts; the active tab gets `aria-current` |
| `Menu` | Dropdown opened by a trigger (`label` is its accessible name); `align` `start` or `end`; closes on outside click, Escape and a click on a link inside it (not on buttons, so a form submit inside the menu is not cancelled). `menuItemStyles` styles its links and buttons |
| `Dialog` | Native `<dialog>` with title, description, footer; closes on Escape and the close button |
| `ThemeToggle` | Light/dark switch; icons swap with CSS so there is no hydration mismatch |

## Showcase

`/kit` (`src/features/kit/`) renders every component, variant and state. In production the route returns 404.

## Related

- [architecture.md](../architecture.md#theme)
- [layout.md](layout.md)

<!--
sources: [src/components/ui/**, src/components/providers.tsx, src/app/globals.css, src/features/kit/**]
-->
