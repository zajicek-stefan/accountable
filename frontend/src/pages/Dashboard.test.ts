import { describe, expect, it } from "vitest";
import { changeFrom } from "./Dashboard";

describe("changeFrom", () => {
  it("gives the percentage change against last month", () => {
    expect(changeFrom(22300, 18400)).toBeCloseTo(-17.49, 1);
    expect(changeFrom(1000, 1500)).toBe(50);
  });
  it("has nothing to compare against when last month was zero", () => {
    expect(changeFrom(0, 500)).toBeNull();
  });
});
