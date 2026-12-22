# Admin (`src/features/admin`)

The shop's day schedule at `/admin`, for users with the `admin` role.

## How it works

1. **Access.** `DaySchedule` calls `requireAdmin` (non-admins go to `/account`, guests to `/login`). Reads run as the signed-in admin through RLS ([database](../database/public.md#access-row-level-security)); the secret key is not used. Admins have no direct write rights on bookings or the catalog.
2. **Day.** `?date=yyyy-MM-dd` (default: today in shop time). Arrows move one day; "Today" returns to `/admin`.
3. **Data** (`getDaySchedule`): active barbers in `sort_order`, their shift for that weekday, and the day's bookings of those barbers except `cancelled` and expired holds, with service and customer names. Times are converted to minutes after midnight in shop time on the server.
4. **Stats:** number of bookings; revenue (confirmed + completed); no-shows; chair utilization = booked minutes (without no-shows) ÷ shift minutes.
5. **Grid** (`ScheduleGrid`): one column per barber, 1.2 px per minute, at least 09:00–20:00 and stretched to whole hours around the earliest and latest shift or booking. Off-shift time and days off are shaded; a red line marks the current time on today's view. Blocks are coloured by status (confirmed, completed, no-show, awaiting payment). On narrow screens the grid scrolls horizontally inside its card.
6. **Marking a visit.** Clicking a block opens a dialog. For a `confirmed` booking that had started when the dialog was opened, "Completed" and "No-show" call `markBooking`. It runs the database function `mark_booking` as the signed-in admin; the function itself checks the admin role, allows only `confirmed` → `completed`/`no_show` and only after `starts_at`, then the route refreshes.
7. **Live updates** (`RealtimeRefresh`): a browser Supabase client passes the session token to Realtime, subscribes to `postgres_changes` on `bookings` and calls `router.refresh()` (debounced 400 ms) on any change. Realtime applies RLS to inserts and updates, so only users who may read a row receive them; delete events carry only the primary key and reach every subscriber. The badge shows "Live" once subscribed.

## Structure

| File | Role |
| --- | --- |
| `day-schedule.tsx` | Server component: access, date navigation, stats, legend |
| `schedule-queries.ts` | `getDaySchedule` |
| `schedule-types.ts` | Types shared by the query and the grid |
| `schedule-grid.tsx` | Client grid and booking dialog |
| `actions.ts` | `markBooking` server action |
| `realtime-refresh.tsx` | Realtime subscription and "Live" badge |

Route: `src/app/(site)/admin/page.tsx`.

## Known gaps

- No admin cancellation or refund, no editing of services, barbers or shifts.

## Related

- [auth.md](auth.md), [booking.md](booking.md), [demo.md](demo.md)
- [database/public.md](../database/public.md)
- [platform/supabase.md](../platform/supabase.md)

<!--
sources: [src/features/admin/**, src/app/(site)/admin/**]
-->
