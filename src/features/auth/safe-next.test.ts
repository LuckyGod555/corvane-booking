import { describe, expect, it } from "vitest";
import { safeNext } from "./safe-next";

describe("safeNext", () => {
  it("keeps same-site paths with query strings", () => {
    expect(safeNext("/book?service=skin-fade&date=2027-01-05")).toBe(
      "/book?service=skin-fade&date=2027-01-05"
    );
  });

  it.each([
    "//evil.com",
    "/\\evil.com",
    "https://evil.com",
    "evil.com",
    "",
    null,
    undefined
  ])("falls back to /account for %j", (value) => {
    expect(safeNext(value)).toBe("/account");
  });
});
