import type { Stage, Status } from "../api";

export interface BadgeColors {
  background: string;
  color: string;
}

const MIDNIGHT = "#073B4C";
const WHITE = "#FFFFFF";

/** The four open stages use the chart colors, in stage order. */
export const STAGE_COLORS: Record<Stage, BadgeColors> = {
  New: { background: "#06D6A0", color: MIDNIGHT },
  Qualified: { background: "#FFC145", color: MIDNIGHT },
  Proposal: { background: "#F78C6B", color: MIDNIGHT },
  Negotiation: { background: "#118AB2", color: WHITE },
  Won: { background: "#06D6A0", color: MIDNIGHT },
  Lost: { background: "#EF476F", color: WHITE },
};

export const STATUS_COLORS: Record<Status, BadgeColors> = {
  Lead: { background: "#FFC145", color: MIDNIGHT },
  Qualified: { background: "#118AB2", color: WHITE },
  Customer: { background: "#06D6A0", color: MIDNIGHT },
};

export function badgeColors(kind: "stage", value: Stage): BadgeColors;
export function badgeColors(kind: "status", value: Status): BadgeColors;
export function badgeColors(kind: "stage" | "status", value: string): BadgeColors {
  const table: Record<string, BadgeColors> = kind === "stage" ? STAGE_COLORS : STATUS_COLORS;
  return table[value];
}

export function StageBadge({ stage }: { stage: Stage }) {
  return <span className="badge" style={badgeColors("stage", stage)}>{stage}</span>;
}

export function StatusBadge({ status }: { status: Status }) {
  return <span className="badge" style={badgeColors("status", status)}>{status}</span>;
}
