import { describe, expect, it } from "vitest";
import { formatDuration, formatPrice, formatShopDate, formatShopTime } from "./format";

describe("formatPrice", () => {
  it("formats cents as whole dollars", () => {
    expect(formatPrice(4000)).toBe("$40");
  });
});

describe("formatDuration", () => {
  it.each([
    [30, "30 min"],
    [60, "1 h"],
    [75, "1 h 15 min"]
  ])("formats %i minutes as %s", (minutes, text) => {
    expect(formatDuration(minutes)).toBe(text);
  });
});

describe("shop time formatting", () => {
  it("shows New York time in winter (UTC−5)", () => {
    expect(formatShopTime("2027-01-05T15:00:00Z")).toBe("10:00");
    expect(formatShopDate("2027-01-05T15:00:00Z")).toBe("Tue, Jan 5");
  });

  it("shows New York time in summer (UTC−4)", () => {
    expect(formatShopTime("2027-07-06T14:00:00Z")).toBe("10:00");
  });
});
