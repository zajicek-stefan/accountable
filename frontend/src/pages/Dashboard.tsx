import { useEffect, useState } from "react";
import { Area, AreaChart, ResponsiveContainer, YAxis } from "recharts";
import { api, type Dashboard as DashboardData } from "../api";
import { BarChart } from "../components/BarChart";
import { FigureCard } from "../components/FigureCard";
import { money, monthLabel } from "../format";

/** Sea Green, Marigold, Coral, Cerulean, in stage order. */
export const STAGE_CHART_COLORS: Record<string, string> = {
  New: "#06D6A0",
  Qualified: "#FFC145",
  Proposal: "#F78C6B",
  Negotiation: "#118AB2",
};

const whole = (value: number) => `$${value.toLocaleString("en-US")}`;
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** Percentage change, or null when there is nothing to compare against. */
export function changeFrom(previous: number, current: number): number | null {
  if (previous === 0) return null;
  return ((current - previous) / previous) * 100;
}

export function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    api.dashboard().then(setData, () => setFailed(true));
  }, []);

  return (
    <main>
      <header className="page">
        <div>
          <h1>Dashboard</h1>
          <p className="lede">Here is where sales stand today.</p>
        </div>
      </header>
      {failed ? (
        <div className="panel message error">Could not load the dashboard. Is the backend running?</div>
      ) : data === null ? (
        <div className="panel message">Loading…</div>
      ) : (
        <DashboardBody data={data} />
      )}
    </main>
  );
}

function DashboardBody({ data }: { data: DashboardData }) {
  const stages = data.pipeline_by_stage;
  const months = data.won_by_month;
  const thisMonth = months[months.length - 1];
  const lastMonth = months[months.length - 2];
  const change = changeFrom(lastMonth.value, thisMonth.value);
  const total = months.reduce((sum, m) => sum + m.value, 0);
  const average = Math.round(total / months.length);
  const largest = stages.reduce((a, b) => (b.value > a.value ? b : a));

  return (
    <>
      <section className="figures">
        <FigureCard
          hero
          label="Open pipeline"
          value={whole(data.open_pipeline_value)}
          unit="USD"
          icon={
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#06D6A0" strokeWidth="1.8" strokeLinecap="round">
              <path d="M2 3h12l-4.5 5v5l-3-1.5V8z" />
            </svg>
          }
        >
          <div className="strip" aria-hidden="true">
            {stages.map((s, i) =>
              s.value > 0 ? (
                <span
                  key={s.stage}
                  style={{
                    width: `${(s.value / Math.max(data.open_pipeline_value, 1)) * 100}%`,
                    background: STAGE_CHART_COLORS[s.stage],
                    animationDelay: `${0.05 + i * 0.07}s`,
                  }}
                />
              ) : null,
            )}
          </div>
          <div className="legend">
            {stages.map((s) => (
              <div key={s.stage}>
                <span className="name">
                  <i className="dot" style={{ background: STAGE_CHART_COLORS[s.stage] }} />
                  {s.stage}
                </span>
                <span className="amt">{whole(s.value)}</span>
              </div>
            ))}
          </div>
        </FigureCard>

        <FigureCard
          label="Open deals"
          value={String(data.open_deal_count)}
          iconBackground="#E1F1F7"
          icon={
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#118AB2" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="4" width="12" height="9" rx="2" />
              <path d="M6 4V3a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1" />
            </svg>
          }
        >
          <div className="tiles" aria-hidden="true">
            {stages.flatMap((s) => Array.from({ length: s.count }, () => s.stage)).map((stage, i) => (
              <span key={i} style={{ background: STAGE_CHART_COLORS[stage], animationDelay: `${i * 35}ms` }} />
            ))}
          </div>
          <p className="note">{stages.map((s) => `${s.count} ${s.stage}`).join(" · ")}</p>
        </FigureCard>

        <FigureCard
          label="Won this month"
          value={whole(data.won_this_month)}
          unit="USD"
          iconBackground="#DDF8EF"
          icon={
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#04805F" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 8.5l3 3 7-7" />
            </svg>
          }
          aside={
            change !== null && (
              <span className={`delta ${change < 0 ? "down" : "up"}`}>
                {change < 0 ? "↓" : "↑"} {Math.abs(change).toFixed(1)}% vs {monthLabel(lastMonth.month).short}
              </span>
            )
          }
        >
          <div className="spark" aria-hidden="true">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={months} margin={{ top: 6, right: 6, bottom: 0, left: 6 }}>
                <defs>
                  <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#06D6A0" stopOpacity={0.28} />
                    <stop offset="1" stopColor="#06D6A0" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <YAxis hide domain={["dataMin", "dataMax"]} />
                <Area
                  type="linear"
                  dataKey="value"
                  stroke="#06D6A0"
                  strokeWidth={2.5}
                  fill="url(#sparkFill)"
                  isAnimationActive={false}
                  dot={(props: { cx?: number; cy?: number; index?: number }) =>
                    props.index === months.length - 1 ? (
                      <circle key="last" cx={props.cx} cy={props.cy} r={4.5} fill="#FFFFFF" stroke="#04805F" strokeWidth={2.5} />
                    ) : (
                      <g key={props.index} />
                    )
                  }
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <p className="note">
            {monthLabel(thisMonth.month).full}, {plural(data.won_this_month_count, "deal")} won
          </p>
        </FigureCard>
      </section>

      <section className="charts">
        <div className="panel chart">
          <div className="chart-head">
            <div>
              <h2>Open pipeline by stage</h2>
              <p className="caption">Value of open deals in each stage</p>
            </div>
            <div className="summary">
              <div className="k">Largest stage</div>
              <div className="v">{largest.value > 0 ? largest.stage : "None"}</div>
            </div>
          </div>
          <BarChart
            ariaLabel="Bar chart of open pipeline value by stage"
            barSize={64}
            data={stages.map((s) => ({
              label: s.stage,
              value: s.value,
              color: STAGE_CHART_COLORS[s.stage],
              title: `${s.stage} · ${plural(s.count, "deal")}`,
            }))}
          />
        </div>

        <div className="panel chart">
          <div className="chart-head">
            <div>
              <h2>Revenue won</h2>
              <p className="caption">Value of deals won in each of the last six months</p>
            </div>
            <div className="summary">
              <div className="k">Six-month total</div>
              <div className="v">{money(total)}</div>
              <div className="k">Average {money(average)} a month</div>
            </div>
          </div>
          <BarChart
            ariaLabel="Bar chart of revenue won in each of the last six months"
            barSize={44}
            average={average}
            data={months.map((m, i) => {
              const last = i === months.length - 1;
              return {
                label: monthLabel(m.month).short,
                value: m.value,
                color: last ? "#06D6A0" : "#9DEBD5",
                title: monthLabel(m.month).full,
                bold: last,
              };
            })}
          />
        </div>
      </section>
    </>
  );
}
