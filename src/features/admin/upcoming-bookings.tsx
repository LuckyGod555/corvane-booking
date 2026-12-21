import { CalendarX } from "lucide-react";
import { connection } from "next/server";
import Badge from "@/components/ui/badge";
import Card from "@/components/ui/card";
import EmptyState from "@/components/ui/empty-state";
import { requireAdmin } from "@/features/auth/session";
import { bookingStatus } from "@/features/booking/status";
import { formatPrice, formatShopDate, formatShopTime } from "@/lib/format";
import { getUpcomingBookings } from "./queries";

export default async function UpcomingBookings() {
  await requireAdmin("/admin");
  await connection();

  const bookings = await getUpcomingBookings();

  if (!bookings.length) {
    return (
      <EmptyState
        icon={CalendarX}
        title="No upcoming bookings"
        description="New bookings from customers will appear here."
        className="mt-8"
      />
    );
  }

  return (
    <Card padded={false} className="mt-8 overflow-x-auto">
      <table className="w-full min-w-[40rem] text-left text-sm">
        <thead className="border-b border-border text-xs text-muted uppercase">
          <tr>
            <th className="px-5 py-3 font-medium">When (ET)</th>
            <th className="px-5 py-3 font-medium">Customer</th>
            <th className="px-5 py-3 font-medium">Service</th>
            <th className="px-5 py-3 font-medium">Barber</th>
            <th className="px-5 py-3 font-medium">Status</th>
            <th className="px-5 py-3 text-right font-medium">Price</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {bookings.map((booking) => (
            <tr key={booking.id}>
              <td className="px-5 py-3 whitespace-nowrap tabular-nums">
                {formatShopDate(booking.startsAt)}, {formatShopTime(booking.startsAt)}
              </td>
              <td className="px-5 py-3">{booking.customerName || "—"}</td>
              <td className="px-5 py-3">{booking.serviceName}</td>
              <td className="px-5 py-3">{booking.barberName}</td>
              <td className="px-5 py-3">
                <Badge tone={bookingStatus[booking.status].tone} dot>
                  {bookingStatus[booking.status].label}
                </Badge>
              </td>
              <td className="px-5 py-3 text-right tabular-nums">
                {formatPrice(booking.priceCents)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
