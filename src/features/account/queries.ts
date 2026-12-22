import "server-only";
import { type DisplayStatus, displayStatus } from "@/features/booking/status";
import { createClient } from "@/lib/supabase/server";

export type CustomerBooking = {
  id: string;
  startsAt: string;
  endsAt: string;
  status: DisplayStatus;
  priceCents: number;
  refunded: boolean;
  serviceName: string;
  barberName: string;
};

export const getMyBookings = async (userId: string, now: number): Promise<CustomerBooking[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bookings")
    .select(
      "id, starts_at, ends_at, status, hold_expires_at, refunded_at, price_cents, services(name), barbers(name)"
    )
    .eq("customer_id", userId)
    .order("starts_at", {
      ascending: false
    });

  if (error) {
    throw new Error("Failed to load bookings");
  }

  return data.map((booking) => ({
    id: booking.id,
    startsAt: booking.starts_at,
    endsAt: booking.ends_at,
    status: displayStatus(booking.status, booking.hold_expires_at, now),
    priceCents: booking.price_cents,
    refunded: Boolean(booking.refunded_at),
    serviceName: booking.services.name,
    barberName: booking.barbers.name
  }));
};
