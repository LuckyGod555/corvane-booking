import { Clock, Scissors, User } from "lucide-react";
import Badge from "@/components/ui/badge";
import Card from "@/components/ui/card";
import { bookingStatus } from "@/features/booking/status";
import { formatPrice, formatShopDate, formatShopTime } from "@/lib/format";
import BookingActions from "./booking-actions";
import type { CustomerBooking } from "./queries";

interface Props {
  booking: CustomerBooking;
  now: number;
}

const freeCancellationMs = 24 * 60 * 60 * 1000;

export default function BookingCard({ booking, now }: Props) {
  const status = bookingStatus[booking.status];
  const active = booking.status === "pending" || booking.status === "confirmed";
  const canCancel =
    booking.status === "pending" ||
    new Date(booking.startsAt).getTime() - now >= freeCancellationMs;

  return (
    <Card className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div className="flex w-20 shrink-0 flex-col items-center rounded-xl bg-surface-muted py-2 text-center">
        <span className="text-xs text-muted uppercase">
          {formatShopDate(booking.startsAt).split(",")[0]}
        </span>
        <span className="font-display text-lg font-semibold tabular-nums">
          {formatShopTime(booking.startsAt)}
        </span>
      </div>
      <div className="min-w-0 flex-1 space-y-1">
        <p className="flex items-center gap-2 font-medium">
          <Scissors aria-hidden className="size-4 text-muted" />
          {booking.serviceName}
        </p>
        <p className="flex items-center gap-2 text-sm text-muted">
          <User aria-hidden className="size-4" />
          {booking.barberName}
        </p>
        <p className="flex items-center gap-2 text-sm text-muted">
          <Clock aria-hidden className="size-4" />
          {formatShopDate(booking.startsAt)}, {formatShopTime(booking.startsAt)}–
          {formatShopTime(booking.endsAt)} ET
        </p>
        {active && (
          <div className="pt-2">
            <BookingActions
              bookingId={booking.id}
              status={booking.status === "pending" ? "pending" : "confirmed"}
              canCancel={canCancel}
            />
          </div>
        )}
      </div>
      <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
        <div className="flex flex-wrap gap-1.5 sm:justify-end">
          <Badge tone={status.tone} dot>
            {status.label}
          </Badge>
          {booking.refunded && <Badge tone="info">Refunded</Badge>}
        </div>
        <span className="font-display text-lg font-semibold">
          {formatPrice(booking.priceCents)}
        </span>
      </div>
    </Card>
  );
}
