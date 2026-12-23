import { TZDate } from "@date-fns/tz";
import type { SupabaseClient } from "@supabase/supabase-js";
import { addDays, format } from "date-fns";
import type { Database } from "../../lib/supabase/database.types.ts";
import { demoAccounts } from "../auth/demo-accounts.ts";

type AdminClient = SupabaseClient<Database>;

type BookingStatus = Database["public"]["Enums"]["booking_status"];

const timeZone = "America/New_York";

const guestNames = [
  "Jordan Miles",
  "Sam Rivera",
  "Chris Okafor",
  "Leo Novak",
  "Ethan Park",
  "Noah Bennett"
];

const daysBack = 3;

const daysAhead = 6;

const random = (seed: number) => {
  let state = seed;

  return () => {
    state = (state + 0x6d2b79f5) | 0;

    let value = Math.imul(state ^ (state >>> 15), 1 | state);

    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;

    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
};

const ensureUser = async (
  supabase: AdminClient,
  existing: { id: string; email?: string }[],
  email: string,
  fullName: string,
  password: string,
  resetPassword: boolean
) => {
  const found = existing.find((user) => user.email === email);
  const attributes = {
    email,
    email_confirm: true,
    user_metadata: {
      full_name: fullName
    },
    ...(resetPassword || !found ? { password } : {})
  };
  const result = found
    ? await supabase.auth.admin.updateUserById(found.id, attributes)
    : await supabase.auth.admin.createUser(attributes);

  if (result.error || !result.data.user) {
    throw result.error ?? new Error(`Failed to save ${email}`);
  }

  return result.data.user.id;
};

const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);

  return hours * 60 + minutes;
};

const shopInstant = (date: string, minutes: number) => {
  const [year, month, day] = date.split("-").map(Number);

  return new TZDate(year, month - 1, day, Math.floor(minutes / 60), minutes % 60, timeZone);
};

const listAllUsers = async (supabase: AdminClient) => {
  const users: { id: string; email?: string }[] = [];
  const perPage = 1000;

  for (let page = 1; ; page += 1) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage
    });

    if (error) {
      throw error;
    }

    users.push(...data.users);

    if (data.users.length < perPage) {
      return users;
    }
  }
};

const overlaps = (aStart: number, aEnd: number, bStart: number, bEnd: number) =>
  aStart < bEnd && bStart < aEnd;

export type DemoResetResult = {
  guests: number;
  bookings: number;
  skipped: number;
};

export const resetDemo = async (
  supabase: AdminClient,
  now = new Date()
): Promise<DemoResetResult> => {
  const users = await listAllUsers(supabase);

  const demoIds: Record<string, string> = {};

  for (const account of Object.values(demoAccounts)) {
    demoIds[account.role] = await ensureUser(
      supabase,
      users,
      account.email,
      account.fullName,
      account.password,
      true
    );

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: account.fullName,
        role: account.role
      })
      .eq("id", demoIds[account.role]);

    if (error) {
      throw error;
    }
  }

  const { error: demoteError } = await supabase
    .from("profiles")
    .update({
      role: "customer"
    })
    .eq("role", "admin")
    .neq("id", demoIds.admin);

  if (demoteError) {
    throw demoteError;
  }

  const guestIds: string[] = [];

  for (const [index, name] of guestNames.entries()) {
    guestIds.push(
      await ensureUser(
        supabase,
        users,
        `guest.${index + 1}@corvane-demo.com`,
        name,
        crypto.randomUUID(),
        false
      )
    );
  }

  const ownedIds = [...guestIds, demoIds.customer, demoIds.admin];
  const { error: deleteError } = await supabase
    .from("bookings")
    .delete()
    .in("customer_id", ownedIds)
    .is("stripe_checkout_session_id", null);

  if (deleteError) {
    throw deleteError;
  }

  const { error: holdsError } = await supabase
    .from("bookings")
    .update({
      status: "cancelled",
      cancelled_at: now.toISOString()
    })
    .eq("status", "pending")
    .lt("hold_expires_at", now.toISOString());

  if (holdsError) {
    throw holdsError;
  }

  const today = new TZDate(now, timeZone);
  const rangeStart = shopInstant(format(addDays(today, -daysBack), "yyyy-MM-dd"), 0);
  const rangeEnd = shopInstant(format(addDays(today, daysAhead + 1), "yyyy-MM-dd"), 0);
  const [services, links, hours, barbers, existing] = await Promise.all([
    supabase.from("services").select("id, duration_min, price_cents").eq("is_active", true),
    supabase.from("barber_services").select("barber_id, service_id"),
    supabase.from("working_hours").select("barber_id, weekday, start_time, end_time"),
    supabase.from("barbers").select("id").eq("is_active", true),
    supabase
      .from("bookings")
      .select("barber_id, starts_at, ends_at")
      .neq("status", "cancelled")
      .gte("starts_at", rangeStart.toISOString())
      .lt("starts_at", rangeEnd.toISOString())
  ]);

  if (services.error || links.error || hours.error || barbers.error || existing.error) {
    throw new Error("Failed to load the catalog");
  }

  const activeBarbers = new Set(barbers.data.map((barber) => barber.id));
  const taken = existing.data.map((booking) => ({
    barberId: booking.barber_id,
    start: new Date(booking.starts_at).getTime(),
    end: new Date(booking.ends_at).getTime()
  }));
  const next = random(Number(format(today, "yyyyMMdd")));
  const pick = <T>(items: T[]) => items[Math.floor(next() * items.length)];
  const rows: Database["public"]["Tables"]["bookings"]["Insert"][] = [];

  for (let offset = -daysBack; offset <= daysAhead; offset += 1) {
    const day = addDays(today, offset);
    const date = format(day, "yyyy-MM-dd");
    const upcoming = offset >= 0;
    const occupancy = upcoming ? 0.35 : 0.6;
    const gapSteps = upcoming ? 4 : 3;
    const shifts = hours.data.filter(
      (row) => row.weekday === day.getDay() && activeBarbers.has(row.barber_id)
    );

    for (const shift of shifts) {
      const offered = services.data.filter((service) =>
        links.data.some(
          (link) => link.barber_id === shift.barber_id && link.service_id === service.id
        )
      );
      const end = toMinutes(shift.end_time);
      let cursor = toMinutes(shift.start_time);

      while (cursor < end) {
        const fitting = offered.filter((item) => cursor + item.duration_min <= end);
        const service = pick(fitting);

        if (!service) {
          break;
        }

        const startsAt = shopInstant(date, cursor);
        const endsAt = shopInstant(date, cursor + service.duration_min);
        const clash = taken.some(
          (booking) =>
            booking.barberId === shift.barber_id &&
            overlaps(booking.start, booking.end, startsAt.getTime(), endsAt.getTime())
        );

        if (!clash && next() < occupancy) {
          const past = endsAt.getTime() < now.getTime();
          const status: BookingStatus = past
            ? next() < 0.1
              ? "no_show"
              : "completed"
            : "confirmed";

          rows.push({
            customer_id: pick(guestIds),
            barber_id: shift.barber_id,
            service_id: service.id,
            starts_at: startsAt.toISOString(),
            ends_at: endsAt.toISOString(),
            status,
            price_cents: service.price_cents
          });
          cursor += service.duration_min;
        } else {
          cursor += 15 * (1 + Math.floor(next() * gapSteps)) + (upcoming ? 30 : 0);
        }
      }
    }
  }

  const pastForCustomer = rows.find((row) => row.status === "completed");

  if (pastForCustomer) {
    pastForCustomer.customer_id = demoIds.customer;
  }

  let inserted = 0;
  let skipped = 0;

  for (const row of rows) {
    const { error } = await supabase.from("bookings").insert(row);

    if (!error) {
      inserted += 1;
    } else if (error.code === "23P01") {
      skipped += 1;
    } else {
      throw error;
    }
  }

  return {
    guests: guestIds.length,
    bookings: inserted,
    skipped
  };
};
