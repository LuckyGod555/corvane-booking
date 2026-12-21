import "server-only";
import { createClient } from "@/lib/supabase/server";

export type AdminBooking = {
  id: string;
  startsAt: string;
  endsAt: string;
  status: "pending" | "confirmed" | "completed" | "no_show" | "cancelled";
  priceCents: number;
  serviceName: string;
  barberName: string;
  customerName: string;
};

export const getUpcomingBookings = async (): Promise<AdminBooking[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bookings")
    .select(
      "id, starts_at, ends_at, status, price_cents, services(name), barbers(name), profiles(full_name)"
    )
    .gte("ends_at", new Date().toISOString())
    .in("status", ["pending", "confirmed"])
    .order("starts_at")
    .limit(100);

  if (error) {
    throw new Error("Failed to load bookings");
  }

  return data.map((booking) => ({
    id: booking.id,
    startsAt: booking.starts_at,
    endsAt: booking.ends_at,
    status: booking.status,
    priceCents: booking.price_cents,
    serviceName: booking.services.name,
    barberName: booking.barbers.name,
    customerName: booking.profiles.full_name
  }));
};
