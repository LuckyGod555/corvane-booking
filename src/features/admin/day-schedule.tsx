import { TZDate } from "@date-fns/tz";
import { addDays, format, parseISO } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";
import { buttonStyles } from "@/components/ui/button-styles";
import Card from "@/components/ui/card";
import { requireAdmin } from "@/features/auth/session";
import { formatPrice } from "@/lib/format";
import { site } from "@/lib/site";
import RealtimeRefresh from "./realtime-refresh";
import ScheduleGrid from "./schedule-grid";
import { getDaySchedule } from "./schedule-queries";

interface Props {
  searchParams: Promise<{
    date?: string;
  }>;
}

const isDate = (value: string | undefined): value is string =>
  Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(parseISO(value).getTime()));

export default async function DaySchedule({ searchParams }: Props) {
  await requireAdmin("/admin");

  const { date: requested } = await searchParams;

  await connection();

  const now = Date.now();
  const local = new TZDate(now, site.timeZone);
  const today = format(local, "yyyy-MM-dd");
  const date = isDate(requested) ? requested : today;
  const { barbers, bookings, stats } = await getDaySchedule(date, now);
  const day = parseISO(date);
  const linkFor = (value: string) => (value === today ? "/admin" : `/admin?date=${value}`);
  const navButton = buttonStyles({
    variant: "secondary",
    size: "icon",
    className: "size-9"
  });
  const tiles = [
    {
      label: "Bookings",
      value: String(stats.bookings)
    },
    {
      label: "Revenue",
      value: formatPrice(stats.revenueCents)
    },
    {
      label: "No-shows",
      value: String(stats.noShows)
    },
    {
      label: "Chair utilization",
      value: `${stats.utilization}%`
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Link
            href={linkFor(format(addDays(day, -1), "yyyy-MM-dd"))}
            aria-label="Previous day"
            className={navButton}
          >
            <ChevronLeft aria-hidden className="size-4" />
          </Link>
          <Link
            href={linkFor(format(addDays(day, 1), "yyyy-MM-dd"))}
            aria-label="Next day"
            className={navButton}
          >
            <ChevronRight aria-hidden className="size-4" />
          </Link>
          <h2 className="ml-2 font-display text-xl font-semibold">{format(day, "EEEE, MMMM d")}</h2>
          {date !== today && (
            <Link
              href="/admin"
              className={buttonStyles({
                variant: "ghost",
                size: "sm"
              })}
            >
              Today
            </Link>
          )}
        </div>
        <RealtimeRefresh />
      </div>
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {tiles.map((tile) => (
          <Card key={tile.label} className="p-4 sm:p-4">
            <dt className="text-xs text-muted">{tile.label}</dt>
            <dd className="mt-1 font-display text-2xl font-semibold tabular-nums">{tile.value}</dd>
          </Card>
        ))}
      </dl>
      <ScheduleGrid
        barbers={barbers}
        bookings={bookings}
        nowMinute={date === today ? local.getHours() * 60 + local.getMinutes() : null}
      />
      <ul className="flex flex-wrap gap-4 text-xs text-muted">
        <li className="flex items-center gap-1.5">
          <span className="size-3 rounded-sm border-l-4 border-accent bg-accent-soft" />
          Confirmed
        </li>
        <li className="flex items-center gap-1.5">
          <span className="size-3 rounded-sm border-l-4 border-success bg-success-soft" />
          Completed
        </li>
        <li className="flex items-center gap-1.5">
          <span className="size-3 rounded-sm border-l-4 border-danger bg-danger-soft" />
          No-show
        </li>
        <li className="flex items-center gap-1.5">
          <span className="size-3 rounded-sm border-l-4 border-dashed border-warning bg-warning-soft" />
          Awaiting payment
        </li>
        <li className="flex items-center gap-1.5">
          <span className="size-3 rounded-sm bg-surface-muted" />
          Off shift
        </li>
      </ul>
    </div>
  );
}
