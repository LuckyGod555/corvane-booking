import { describe, expect, it } from "vitest";
import {
  bookingHorizonDays,
  shopDateRange,
  spreadEvenly,
  upcomingWorkingDates,
  weekdayOf
} from "./dates";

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

describe("upcomingWorkingDates", () => {
  it("starts from the shop's today and keeps only working weekdays", () => {
    const dates = upcomingWorkingDates(new Date("2027-01-06T03:30:00Z"), [2, 6]);

    expect(dates.slice(0, 3)).toEqual(["2027-01-05", "2027-01-09", "2027-01-12"]);
    expect(dates.at(-1)).toBe("2027-02-02");
  });
});

describe("spreadEvenly", () => {
  it("returns short lists unchanged", () => {
    expect(spreadEvenly([1, 2, 3], 6)).toEqual([1, 2, 3]);
  });

  it("keeps the first and last items and never repeats one", () => {
    const spread = spreadEvenly([0, 1, 2, 3, 4, 5, 6], 6);

    expect(spread[0]).toBe(0);
    expect(spread.at(-1)).toBe(6);
    expect(new Set(spread).size).toBe(6);
  });
});
