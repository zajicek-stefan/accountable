import { describe, expect, it } from "vitest";
import { formatDate, formatToday, money, moneyShort, monthLabel } from "./format";

describe("money", () => {
  it("shows whole dollars with the currency", () => {
    expect(money(184500)).toBe("$184,500 USD");
    expect(money(0)).toBe("$0 USD");
  });
});

describe("moneyShort", () => {
  it("uses k for thousands", () => {
    expect(moneyShort(48500)).toBe("$48.5k");
    expect(moneyShort(12000)).toBe("$12k");
    expect(moneyShort(80000)).toBe("$80k");
  });
  it("leaves small amounts alone", () => {
    expect(moneyShort(800)).toBe("$800");
    expect(moneyShort(0)).toBe("$0");
  });
  it("uses m for millions", () => {
    expect(moneyShort(1_250_000)).toBe("$1.3m");
  });
});

describe("dates", () => {
  it("formats a day without shifting it", () => {
    expect(formatDate("2026-12-14")).toBe("14 Dec 2026");
    expect(formatDate("2026-01-01T00:30:00")).toBe("1 Jan 2026");
  });
  it("formats today for the nav bar", () => {
    expect(formatToday(new Date(2026, 11, 14))).toBe("Mon 14 Dec 2026");
  });
  it("labels a month", () => {
    expect(monthLabel("2026-12")).toEqual({ short: "Dec", full: "December 2026" });
  });
});
