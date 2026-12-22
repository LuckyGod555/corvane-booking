import { describe, expect, it } from "vitest";
import { bookingHorizonDays, shopDateRange, weekdayOf } from "./dates";

describe("shopDateRange", () => {
  it("uses the shop's date, not UTC, late in the New York evening", () => {
    expect(shopDateRange(new Date("2027-01-06T03:30:00Z"))).toEqual({
      minDate: "2027-01-05",
      maxDate: "2027-02-04"
    });
  });

  it("spans the booking horizon", () => {
    const { minDate, maxDate } = shopDateRange(new Date("2027-03-01T12:00:00Z"));
    const days = (Date.parse(maxDate) - Date.parse(minDate)) / 86_400_000;

    expect(days).toBe(bookingHorizonDays);
  });
});

describe("weekdayOf", () => {
  it("returns 0 for Sunday and 1 for Monday independent of the machine time zone", () => {
    expect(weekdayOf("2027-01-03")).toBe(0);
    expect(weekdayOf("2027-01-04")).toBe(1);
  });
});
