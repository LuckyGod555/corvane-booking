import { describe, expect, it } from "vitest";
import { bookingStatus, displayStatus } from "./status";

const now = Date.parse("2027-01-05T15:00:00Z");

describe("displayStatus", () => {
  it("keeps a pending booking whose hold is still running", () => {
    expect(displayStatus("pending", "2027-01-05T15:10:00Z", now)).toBe("pending");
  });

  it("shows a pending booking with a passed hold as expired", () => {
    expect(displayStatus("pending", "2027-01-05T14:59:59Z", now)).toBe("expired");
  });

  it("shows a pending booking without a hold time as expired", () => {
    expect(displayStatus("pending", null, now)).toBe("expired");
  });

  it.each([
    "confirmed",
    "completed",
    "no_show",
    "cancelled"
  ] as const)("passes %s through regardless of the hold", (status) => {
    expect(displayStatus(status, null, now)).toBe(status);
  });

  it("has a label for every status it can return", () => {
    for (const status of ["pending", "confirmed", "completed", "no_show", "cancelled", "expired"]) {
      expect(bookingStatus[status as keyof typeof bookingStatus].label).toBeTruthy();
    }
  });
});
