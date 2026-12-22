import "server-only";
import { TZDate } from "@date-fns/tz";
import { displayStatus } from "@/features/booking/status";
import { site } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import type { ScheduleBarber, ScheduleBooking, ScheduleStats } from "./schedule-types";

const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);

  return hours * 60 + minutes;
};

const shopMinutes = (iso: string) => {
  const local = new TZDate(iso, site.timeZone);

  return local.getHours() * 60 + local.getMinutes();
};

const dayBounds = (date: string) => {
  const [year, month, day] = date.split("-").map(Number);
  const start = new TZDate(year, month - 1, day, site.timeZone);
  const end = new TZDate(year, month - 1, day + 1, site.timeZone);

  return {
    start,
    end
  };
};

export const getDaySchedule = async (date: string, now: number) => {
  const supabase = await createClient();
  const { start, end } = dayBounds(date);
  const [barbers, hours, bookings] = await Promise.all([
    supabase.from("barbers").select("id, name").eq("is_active", true).order("sort_order"),
    supabase
      .from("working_hours")
      .select("barber_id, start_time, end_time")
      .eq("weekday", start.getDay()),
    supabase
      .from("bookings")
      .select(
        "id, barber_id, starts_at, ends_at, status, hold_expires_at, price_cents, services(name), profiles(full_name)"
      )
      .gte("starts_at", start.toISOString())
      .lt("starts_at", end.toISOString())
      .neq("status", "cancelled")
      .order("starts_at")
  ]);

  if (barbers.error || hours.error || bookings.error) {
    throw new Error("Failed to load the schedule");
  }

  const scheduleBarbers: ScheduleBarber[] = barbers.data.map((barber) => {
    const shift = hours.data.find((row) => row.barber_id === barber.id);

    return {
      id: barber.id,
      name: barber.name,
      shift: shift
        ? {
            start: toMinutes(shift.start_time),
            end: toMinutes(shift.end_time)
          }
        : null
    };
  });

  const activeIds = new Set(scheduleBarbers.map((barber) => barber.id));
  const scheduleBookings: ScheduleBooking[] = bookings.data
    .filter((booking) => activeIds.has(booking.barber_id))
    .map((booking) => ({
      id: booking.id,
      barberId: booking.barber_id,
      startMinute: shopMinutes(booking.starts_at),
      endMinute: shopMinutes(booking.ends_at) || 24 * 60,
      startsAt: booking.starts_at,
      endsAt: booking.ends_at,
      status: displayStatus(booking.status, booking.hold_expires_at, now),
      serviceName: booking.services.name,
      customerName: booking.profiles.full_name,
      priceCents: booking.price_cents
    }))
    .filter((booking) => booking.status !== "expired");

  const shiftMinutes = scheduleBarbers.reduce(
    (sum, barber) => sum + (barber.shift ? barber.shift.end - barber.shift.start : 0),
    0
  );
  const bookedMinutes = scheduleBookings
    .filter((booking) => booking.status !== "no_show")
    .reduce((sum, booking) => sum + booking.endMinute - booking.startMinute, 0);
  const stats: ScheduleStats = {
    bookings: scheduleBookings.length,
    revenueCents: scheduleBookings
      .filter((booking) => booking.status === "confirmed" || booking.status === "completed")
      .reduce((sum, booking) => sum + booking.priceCents, 0),
    noShows: scheduleBookings.filter((booking) => booking.status === "no_show").length,
    utilization: shiftMinutes ? Math.round((bookedMinutes / shiftMinutes) * 100) : 0
  };

  return {
    barbers: scheduleBarbers,
    bookings: scheduleBookings,
    stats
  };
};
