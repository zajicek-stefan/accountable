import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { badgeColors, StageBadge, StatusBadge } from "./Badge";

const MIDNIGHT = "#073B4C";
const WHITE = "#FFFFFF";

describe("badge colors", () => {
  it.each([
    ["New", "#06D6A0", MIDNIGHT],
    ["Qualified", "#FFC145", MIDNIGHT],
    ["Proposal", "#F78C6B", MIDNIGHT],
    ["Negotiation", "#118AB2", WHITE],
    ["Won", "#06D6A0", MIDNIGHT],
    ["Lost", "#EF476F", WHITE],
  ] as const)("stage %s", (stage, background, color) => {
    expect(badgeColors("stage", stage)).toEqual({ background, color });
  });

  it.each([
    ["Lead", "#FFC145", MIDNIGHT],
    ["Qualified", "#118AB2", WHITE],
    ["Customer", "#06D6A0", MIDNIGHT],
  ] as const)("status %s", (status, background, color) => {
    expect(badgeColors("status", status)).toEqual({ background, color });
  });

  it("renders the label with its colors", () => {
    render(<><StageBadge stage="Lost" /><StatusBadge status="Lead" /></>);
    expect(screen.getByText("Lost")).toHaveStyle({ background: "#EF476F", color: WHITE });
    expect(screen.getByText("Lead")).toHaveStyle({ background: "#FFC145" });
  });
});
