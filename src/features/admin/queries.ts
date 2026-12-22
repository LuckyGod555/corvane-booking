import "server-only";
import { type DisplayStatus, displayStatus } from "@/features/booking/status";
import { createClient } from "@/lib/supabase/server";

export type AdminBooking = {
  id: string;
  startsAt: string;
  endsAt: string;
  status: DisplayStatus;
  priceCents: number;
  serviceName: string;
  barberName: string;
  customerName: string;
};

export const getUpcomingBookings = async (): Promise<AdminBooking[]> => {
  const supabase = await createClient();
  const now = new Date();
  const { data, error } = await supabase
    .from("bookings")
    .select(
      "id, starts_at, ends_at, status, hold_expires_at, price_cents, services(name), barbers(name), profiles(full_name)"
    )
    .gte("ends_at", now.toISOString())
    .or(`status.eq.confirmed,and(status.eq.pending,hold_expires_at.gt.${now.toISOString()})`)
    .order("starts_at")
    .limit(100);

  if (error) {
    throw new Error("Failed to load bookings");
  }

  return data.map((booking) => ({
    id: booking.id,
    startsAt: booking.starts_at,
    endsAt: booking.ends_at,
    status: displayStatus(booking.status, booking.hold_expires_at, now.getTime()),
    priceCents: booking.price_cents,
    serviceName: booking.services.name,
    barberName: booking.barbers.name,
    customerName: booking.profiles.full_name
  }));
};
