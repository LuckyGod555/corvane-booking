import { beforeAll, describe, expect, it } from "vitest";
import { createDatabase } from "./harness";

const customerA = "00000000-0000-0000-0000-00000000000a";
const customerB = "00000000-0000-0000-0000-00000000000b";
const admin = "00000000-0000-0000-0000-0000000000ad";

type Database = Awaited<ReturnType<typeof createDatabase>>;

type Slot = {
  barber_id: string;
  starts_at: Date;
};

const shopTime = (database: Database, value: Date | string) =>
  database
    .query<{ time: string }>(
      "select to_char($1::timestamptz at time zone 'America/New_York', 'HH24:MI') as time",
      [value instanceof Date ? value.toISOString() : value]
    )
    .then((result) => result.rows?.[0].time);

const plusMinutes = (value: Date, minutes: number) =>
  new Date(value.getTime() + minutes * 60_000).toISOString();

describe("access rules", () => {
  let database: Database;

  beforeAll(async () => {
    database = await createDatabase();
    await database.createUser(customerA, "customer", "Alice");
    await database.createUser(admin, "admin");
  });

  it("creates a profile with the sign-up name", async () => {
    const { rows } = await database.query<{ full_name: string; role: string }>(
      "select full_name, role from public.profiles where id = $1",
      [customerA]
    );

    expect(rows?.[0]).toEqual({
      full_name: "Alice",
      role: "customer"
    });
  });

  it("lets anyone read the active catalog", async () => {
    const services = await database.as(null, "select id from public.services");
    const barbers = await database.as(null, "select id from public.barbers");

    expect(services.rows).toHaveLength(6);
    expect(barbers.rows).toHaveLength(4);
  });

  it("lets a customer rename themselves but not become admin", async () => {
    const rename = await database.as(
      customerA,
      "update public.profiles set full_name = 'Alice C.' where id = $1 returning id",
      [customerA]
    );
    const promote = await database.as(
      customerA,
      "update public.profiles set role = 'admin' where id = $1",
      [customerA]
    );

    expect(rename.rows).toHaveLength(1);
    expect(promote.error).toMatch(/permission denied/);
  });

  it("does not let customers or admins edit the catalog", async () => {
    for (const user of [customerA, admin]) {
      const price = await database.as(user, "update public.services set price_cents = 1");
      const hours = await database.as(user, "delete from public.working_hours");

      expect(price.error).toMatch(/permission denied/);
      expect(hours.error).toMatch(/permission denied/);
    }
  });

  it("keeps processed Stripe events away from every client", async () => {
    const result = await database.as(admin, "select * from public.stripe_events");

    expect(result.error).toMatch(/permission denied/);
  });
});

describe("free slots and booking", () => {
  let database: Database;
  let tuesday: string;
  let marcusFirst: Slot;

  beforeAll(async () => {
    database = await createDatabase();
    await database.createUser(customerA);
    await database.createUser(customerB);
    await database.createUser(admin, "admin");
    tuesday = await database.nextWeekday(2);

    const { rows } = await database.as<Slot>(
      null,
      "select * from public.get_available_slots($1, $2::date)",
      [database.ids["skin-fade"], tuesday]
    );

    marcusFirst = rows?.find((slot) => slot.barber_id === database.ids["marcus-hale"]) as Slot;
  });

  it("offers slots only from barbers who perform the service, from the shift start", async () => {
    const { rows } = await database.as<Slot>(
      null,
      "select * from public.get_available_slots($1, $2::date)",
      [database.ids["skin-fade"], tuesday]
    );
    const barbers = new Set(rows?.map((slot) => slot.barber_id));

    expect(barbers).toEqual(new Set([database.ids["marcus-hale"], database.ids["ava-lin"]]));
    expect(await shopTime(database, marcusFirst.starts_at)).toBe("10:00");
  });

  it("offers nothing on Monday, when the shop is closed", async () => {
    const monday = await database.nextWeekday(1);
    const { rows } = await database.as<Slot>(
      null,
      "select * from public.get_available_slots($1, $2::date)",
      [database.ids["skin-fade"], monday]
    );

    expect(rows).toHaveLength(0);
  });

  it("requires a signed-in customer to book", async () => {
    const result = await database.as(null, "select public.create_booking($1, $2, $3)", [
      database.ids["skin-fade"],
      marcusFirst.starts_at.toISOString(),
      database.ids["marcus-hale"]
    ]);

    expect(result.error).toMatch(/permission denied/);
  });

  it("prevents double booking and falls through to another barber for 'any'", async () => {
    const args = [database.ids["skin-fade"], marcusFirst.starts_at.toISOString()];
    const first = await database.as(customerA, "select public.create_booking($1, $2, $3)", [
      ...args,
      database.ids["marcus-hale"]
    ]);
    const second = await database.as(customerB, "select public.create_booking($1, $2, $3)", [
      ...args,
      database.ids["marcus-hale"]
    ]);
    const any = await database.as<{ id: string }>(
      customerB,
      "select public.create_booking($1, $2) as id",
      args
    );
    const barber = await database.query<{ barber_id: string }>(
      "select barber_id from public.bookings where id = $1",
      [any.rows?.[0].id]
    );

    expect(first.error).toBeUndefined();
    expect(second.error).toMatch(/slot_unavailable/);
    expect(barber.rows?.[0].barber_id).toBe(database.ids["ava-lin"]);
  });

  it("rejects overlapping, off-grid and past-closing times", async () => {
    const overlap = await database.as(customerB, "select public.create_booking($1, $2, $3)", [
      database.ids["beard-trim"],
      plusMinutes(marcusFirst.starts_at, 30),
      database.ids["marcus-hale"]
    ]);
    const offGrid = await database.as(customerB, "select public.create_booking($1, $2, $3)", [
      database.ids["beard-trim"],
      plusMinutes(marcusFirst.starts_at, 185),
      database.ids["marcus-hale"]
    ]);
    const afterClose = await database.as(customerB, "select public.create_booking($1, $2, $3)", [
      database.ids["skin-fade"],
      plusMinutes(marcusFirst.starts_at, 450),
      database.ids["marcus-hale"]
    ]);

    expect(overlap.error).toMatch(/slot_unavailable/);
    expect(offGrid.error).toMatch(/invalid_time/);
    expect(afterClose.error).toMatch(/slot_unavailable/);
  });

  it("hides booked times from the slot list", async () => {
    const { rows } = await database.as<Slot>(
      null,
      "select * from public.get_available_slots($1, $2::date, $3)",
      [database.ids["skin-fade"], tuesday, database.ids["marcus-hale"]]
    );
    const times = await Promise.all((rows ?? []).map((slot) => shopTime(database, slot.starts_at)));

    expect(times).not.toContain("10:00");
    expect(times).not.toContain("10:45");
    expect(times).toContain("11:00");
  });

  it("shows customers only their own bookings and admins all of them", async () => {
    const ownA = await database.as(customerA, "select id from public.bookings");
    const ownB = await database.as(customerB, "select id from public.bookings");
    const all = await database.as(admin, "select id from public.bookings");
    const anon = await database.as(null, "select id from public.bookings");

    expect(ownA.rows).toHaveLength(1);
    expect(ownB.rows).toHaveLength(1);
    expect(all.rows).toHaveLength(2);
    expect(anon.rows ?? []).toHaveLength(0);
  });

  it("blocks direct inserts (price tampering) and status updates by customers", async () => {
    const insert = await database.as(
      customerA,
      `insert into public.bookings (customer_id, barber_id, service_id, starts_at, ends_at, price_cents)
       values ($1, $2, $3, now() + interval '5 days', now() + interval '5 days 1 hour', 1)`,
      [customerA, database.ids["marcus-hale"], database.ids["skin-fade"]]
    );
    const confirm = await database.as(
      customerA,
      "update public.bookings set status = 'confirmed' where customer_id = $1",
      [customerA]
    );

    expect(insert.error).toMatch(/permission denied/);
    expect(confirm.error).toMatch(/permission denied/);
  });

  it("enforces no overlap in the table itself", async () => {
    const result = await database.query(
      `insert into public.bookings (customer_id, barber_id, service_id, starts_at, ends_at, price_cents, status)
       select customer_id, barber_id, service_id, starts_at, ends_at, price_cents, 'confirmed'
       from public.bookings where customer_id = $1`,
      [customerA]
    );

    expect(result.error).toMatch(/bookings_no_overlap/);
  });

  it("releases an expired hold when someone books the same time", async () => {
    await database.query(
      "update public.bookings set hold_expires_at = now() - interval '1 minute' where customer_id = $1",
      [customerA]
    );

    const rebook = await database.as(customerB, "select public.create_booking($1, $2, $3)", [
      database.ids["skin-fade"],
      marcusFirst.starts_at.toISOString(),
      database.ids["marcus-hale"]
    ]);
    const { rows } = await database.query<{ status: string }>(
      "select status from public.bookings where customer_id = $1",
      [customerA]
    );

    expect(rebook.error).toBeUndefined();
    expect(rows?.[0].status).toBe("cancelled");
  });

  it("allows at most three active holds per customer", async () => {
    const results = [];

    for (const hours of [1, 2, 3]) {
      results.push(
        await database.as(customerA, "select public.create_booking($1, $2, $3)", [
          database.ids["beard-trim"],
          plusMinutes(marcusFirst.starts_at, hours * 60 + 30),
          database.ids["marcus-hale"]
        ])
      );
    }

    const fourth = await database.as(customerA, "select public.create_booking($1, $2, $3)", [
      database.ids["beard-trim"],
      plusMinutes(marcusFirst.starts_at, 300),
      database.ids["marcus-hale"]
    ]);

    expect(results.map((result) => result.error)).toEqual([undefined, undefined, undefined]);
    expect(fourth.error).toMatch(/too_many_holds/);
  });
});

describe("marking visits", () => {
  let database: Database;
  let started: string;
  let upcoming: string;

  const insertConfirmed = async (offsetHours: number) => {
    const { rows } = await database.query<{ id: string }>(
      `insert into public.bookings (customer_id, barber_id, service_id, starts_at, ends_at, status, price_cents)
       values ($1, $2, $3, now() + make_interval(hours => $4), now() + make_interval(hours => $4) + interval '30 minutes', 'confirmed', 2500)
       returning id`,
      [customerA, database.ids["marcus-hale"], database.ids["beard-trim"], offsetHours]
    );

    return rows?.[0].id as string;
  };

  beforeAll(async () => {
    database = await createDatabase();
    await database.createUser(customerA);
    await database.createUser(admin, "admin");
    started = await insertConfirmed(-1);
    upcoming = await insertConfirmed(48);
  });

  it("refuses customers and anonymous callers", async () => {
    const customer = await database.as(customerA, "select public.mark_booking($1, 'completed')", [
      started
    ]);
    const anon = await database.as(null, "select public.mark_booking($1, 'completed')", [started]);

    expect(customer.error).toMatch(/not_authorized/);
    expect(anon.error).toMatch(/permission denied/);
  });

  it("allows only completed or no-show, only after the start", async () => {
    const cancel = await database.as(admin, "select public.mark_booking($1, 'cancelled')", [
      started
    ]);
    const early = await database.as(admin, "select public.mark_booking($1, 'no_show')", [upcoming]);

    expect(cancel.error).toMatch(/invalid_status/);
    expect(early.error).toMatch(/not_markable/);
  });

  it("marks a started visit once", async () => {
    const first = await database.as(admin, "select public.mark_booking($1, 'completed')", [
      started
    ]);
    const second = await database.as(admin, "select public.mark_booking($1, 'no_show')", [started]);

    expect(first.error).toBeUndefined();
    expect(second.error).toMatch(/not_markable/);
  });

  it("gives admins no direct update rights on bookings", async () => {
    const result = await database.as(
      admin,
      "update public.bookings set status = 'cancelled' where id = $1",
      [upcoming]
    );

    expect(result.error).toMatch(/permission denied/);
  });
});
