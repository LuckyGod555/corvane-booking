import "server-only";
import { createClient } from "@/lib/supabase/server";

export type CustomerBooking = {
  id: string;
  startsAt: string;
  endsAt: string;
  status: "pending" | "confirmed" | "completed" | "no_show" | "cancelled";
  priceCents: number;
  serviceName: string;
  barberName: string;
};

export const getMyBookings = async (userId: string): Promise<CustomerBooking[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bookings")
    .select("id, starts_at, ends_at, status, price_cents, services(name), barbers(name)")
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
    status: booking.status,
    priceCents: booking.price_cents,
    serviceName: booking.services.name,
    barberName: booking.barbers.name
  }));
};
