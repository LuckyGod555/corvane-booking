"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import Avatar from "@/components/ui/avatar";
import Badge from "@/components/ui/badge";
import Button from "@/components/ui/button";
import Dialog from "@/components/ui/dialog";
import { bookingStatus } from "@/features/booking/status";
import { cn } from "@/lib/cn";
import { formatPrice, formatShopTime } from "@/lib/format";
import { markBooking } from "./actions";
import type { ScheduleBarber, ScheduleBooking } from "./schedule-types";

interface Props {
  barbers: ScheduleBarber[];
  bookings: ScheduleBooking[];
  nowMinute: number | null;
}

const pixelsPerMinute = 1.2;

const blockStyles: Record<string, string> = {
  confirmed: "border-accent bg-accent-soft text-accent-soft-fg",
  completed: "border-success bg-success-soft text-success-soft-fg",
  no_show: "border-danger bg-danger-soft text-danger-soft-fg",
  pending: "border-dashed border-warning bg-warning-soft text-warning-soft-fg"
};

const label = (minute: number) =>
  `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;

export default function ScheduleGrid({ barbers, bookings, nowMinute }: Props) {
  const [selected, setSelected] = useState<ScheduleBooking>();
  const [openedAt, setOpenedAt] = useState(0);
  const [pending, startTransition] = useTransition();

  const shifts = barbers.flatMap((barber) => (barber.shift ? [barber.shift] : []));
  const gridStart =
    Math.floor(
      Math.min(
        9 * 60,
        ...shifts.map((shift) => shift.start),
        ...bookings.map((booking) => booking.startMinute)
      ) / 60
    ) * 60;
  const gridEnd =
    Math.ceil(
      Math.max(
        20 * 60,
        ...shifts.map((shift) => shift.end),
        ...bookings.map((booking) => booking.endMinute)
      ) / 60
    ) * 60;
  const hours = Array.from(
    {
      length: (gridEnd - gridStart) / 60
    },
    (_, index) => gridStart + index * 60
  );
  const height = (gridEnd - gridStart) * pixelsPerMinute;
  const top = (minute: number) => (minute - gridStart) * pixelsPerMinute;
  const canMark =
    selected?.status === "confirmed" && new Date(selected.startsAt).getTime() <= openedAt;

  const handleOpen = (booking: ScheduleBooking) => {
    setOpenedAt(Date.now());
    setSelected(booking);
  };

  const handleClose = () => setSelected(undefined);

  const handleMark = (status: "completed" | "no_show") => {
    if (!selected) {
      return;
    }

    startTransition(async () => {
      const result = await markBooking({
        bookingId: selected.id,
        status
      });

      if (result.error) {
        toast.error(result.error);

        return;
      }

      toast.success(status === "completed" ? "Marked as completed" : "Marked as no-show");
      setSelected(undefined);
    });
  };

  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-card">
      <div
        className="grid min-w-[44rem]"
        style={{
          gridTemplateColumns: `3.5rem repeat(${barbers.length}, minmax(9rem, 1fr))`
        }}
      >
        <div className="sticky left-0 z-20 border-b border-border bg-surface" />
        {barbers.map((barber) => (
          <div
            key={barber.id}
            className="flex items-center gap-2 border-b border-l border-border px-3 py-3"
          >
            <Avatar name={barber.name} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{barber.name}</p>
              <p className="text-xs text-muted">
                {barber.shift
                  ? `${label(barber.shift.start)}–${label(barber.shift.end)}`
                  : "Day off"}
              </p>
            </div>
          </div>
        ))}
        <div
          className="sticky left-0 z-10 bg-surface"
          style={{
            height
          }}
        >
          {hours.map((hour) => (
            <span
              key={hour}
              className="absolute right-2 -translate-y-1/2 text-xs text-muted tabular-nums"
              style={{
                top: top(hour)
              }}
            >
              {hour === gridStart ? "" : label(hour)}
            </span>
          ))}
        </div>
        {barbers.map((barber) => (
          <div
            key={barber.id}
            className="relative border-l border-border"
            style={{
              height
            }}
          >
            {hours.map((hour) => (
              <div
                key={hour}
                aria-hidden
                className="absolute inset-x-0 border-t border-border/70"
                style={{
                  top: top(hour)
                }}
              />
            ))}
            {barber.shift ? (
              <>
                <div
                  aria-hidden
                  className="absolute inset-x-0 top-0 bg-surface-muted"
                  style={{
                    height: top(barber.shift.start)
                  }}
                />
                <div
                  aria-hidden
                  className="absolute inset-x-0 bottom-0 bg-surface-muted"
                  style={{
                    top: top(barber.shift.end)
                  }}
                />
              </>
            ) : (
              <div aria-hidden className="absolute inset-0 bg-surface-muted" />
            )}
            {bookings
              .filter((booking) => booking.barberId === barber.id)
              .map((booking) => (
                <button
                  key={booking.id}
                  type="button"
                  onClick={() => handleOpen(booking)}
                  className={cn(
                    "absolute inset-x-1 overflow-hidden rounded-lg border-l-4 px-2 py-1 text-left text-xs transition-shadow outline-none hover:shadow-pop focus-visible:ring-2 focus-visible:ring-ring",
                    blockStyles[booking.status]
                  )}
                  style={{
                    top: top(booking.startMinute) + 1,
                    height: (booking.endMinute - booking.startMinute) * pixelsPerMinute - 2
                  }}
                >
                  <span className="block font-semibold tabular-nums">
                    {label(booking.startMinute)} · {booking.serviceName}
                  </span>
                  <span className="block truncate opacity-80">{booking.customerName}</span>
                </button>
              ))}
            {nowMinute !== null && nowMinute >= gridStart && nowMinute <= gridEnd && (
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-danger"
                style={{
                  top: top(nowMinute)
                }}
              />
            )}
          </div>
        ))}
      </div>
      <Dialog
        open={Boolean(selected)}
        onClose={handleClose}
        title={selected ? `${selected.serviceName} · ${selected.customerName}` : ""}
        description={
          selected
            ? `${formatShopTime(selected.startsAt)}–${formatShopTime(selected.endsAt)} ET · ${formatPrice(selected.priceCents)}`
            : undefined
        }
        footer={
          canMark ? (
            <>
              <Button variant="secondary" loading={pending} onClick={() => handleMark("no_show")}>
                No-show
              </Button>
              <Button loading={pending} onClick={() => handleMark("completed")}>
                Completed
              </Button>
            </>
          ) : (
            <Button variant="secondary" onClick={handleClose}>
              Close
            </Button>
          )
        }
      >
        {selected && (
          <div className="space-y-2 text-sm">
            <Badge tone={bookingStatus[selected.status].tone} dot>
              {bookingStatus[selected.status].label}
            </Badge>
            {!canMark && selected.status === "confirmed" && (
              <p className="text-muted">You can mark the visit once it has started.</p>
            )}
          </div>
        )}
      </Dialog>
    </div>
  );
}
