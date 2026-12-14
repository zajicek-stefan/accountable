const whole = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

/** 184500 -> "$184,500 USD" */
export function money(value: number): string {
  return `$${whole.format(value)} USD`;
}

/** Short form for chart axes and labels: 48500 -> "$48.5k", 12000 -> "$12k", 800 -> "$800". */
export function moneyShort(value: number): string {
  if (Math.abs(value) >= 1_000_000) return `$${trim(value / 1_000_000)}m`;
  if (Math.abs(value) >= 1000) return `$${trim(value / 1000)}k`;
  return `$${value}`;
}

const trim = (n: number) => String(Number(n.toFixed(1)));

/** A "YYYY-MM-DD" string as a local date, with no time zone shift. */
export function parseDay(day: string): Date {
  const [y, m, d] = day.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** "2026-12-14" (or a timestamp) -> "14 Dec 2026" */
export function formatDate(day: string): string {
  const date = parseDay(day);
  return `${date.getDate()} ${date.toLocaleString("en-US", { month: "short" })} ${date.getFullYear()}`;
}

/** Today in the nav bar: "Mon 14 Dec 2026" */
export function formatToday(date: Date): string {
  const weekday = date.toLocaleString("en-US", { weekday: "short" });
  const month = date.toLocaleString("en-US", { month: "short" });
  return `${weekday} ${date.getDate()} ${month} ${date.getFullYear()}`;
}

/** "2026-12" -> { short: "Dec", full: "December 2026" } */
export function monthLabel(month: string): { short: string; full: string } {
  const date = parseDay(`${month}-01`);
  return {
    short: date.toLocaleString("en-US", { month: "short" }),
    full: `${date.toLocaleString("en-US", { month: "long" })} ${date.getFullYear()}`,
  };
}
