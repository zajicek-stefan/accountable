import {
  Bar,
  CartesianGrid,
  Cell,
  LabelList,
  BarChart as RechartsBarChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { money, moneyShort } from "../format";

export interface BarDatum {
  label: string;
  value: number;
  color: string;
  /** First line of the tooltip, e.g. "New · 3 deals" or "December 2026". */
  title: string;
  bold?: boolean;
}

interface Props {
  data: BarDatum[];
  barSize: number;
  ariaLabel: string;
  /** Draws a dashed average line at this value. */
  average?: number;
}

const MUTED = "#5A7A85";
const MIDNIGHT = "#073B4C";

function TooltipBox({ active, payload }: { active?: boolean; payload?: { payload: BarDatum }[] }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="tip">
      {d.title}
      <b>{money(d.value)}</b>
    </div>
  );
}

function CategoryTick({ x, y, payload, data }: { x?: number; y?: number; payload?: { value: string }; data: BarDatum[] }) {
  const bold = data.find((d) => d.label === payload?.value)?.bold;
  return (
    <text x={x} y={(y ?? 0) + 16} textAnchor="middle" fill={MIDNIGHT} fontSize={13} fontWeight={bold ? 700 : 400} fontFamily="Instrument Sans, sans-serif">
      {payload?.value}
    </text>
  );
}

export function BarChart({ data, barSize, ariaLabel, average }: Props) {
  return (
    <div className="chart-body" role="img" aria-label={ariaLabel}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsBarChart data={data} margin={{ top: 24, right: 8, bottom: 8, left: 0 }}>
          <CartesianGrid vertical={false} stroke="#E6EDEF" />
          <XAxis dataKey="label" axisLine={false} tickLine={false} interval={0} tick={<CategoryTick data={data} />} />
          <YAxis
            axisLine={false}
            tickLine={false}
            width={52}
            tickFormatter={moneyShort}
            tick={{ fill: MUTED, fontSize: 11, fontFamily: "JetBrains Mono, monospace" }}
          />
          <Tooltip content={<TooltipBox />} cursor={false} isAnimationActive={false} />
          <Bar dataKey="value" barSize={barSize} radius={[8, 8, 0, 0]} animationDuration={800}>
            {data.map((d) => (
              <Cell key={d.label} fill={d.color} />
            ))}
            <LabelList
              dataKey="value"
              position="top"
              offset={9}
              formatter={(v: unknown) => moneyShort(Number(v))}
              style={{ fill: MIDNIGHT, fontSize: 12, fontWeight: 600, fontFamily: "JetBrains Mono, monospace" }}
            />
          </Bar>
          {average !== undefined && (
            <ReferenceLine
              y={average}
              stroke={MIDNIGHT}
              strokeOpacity={0.45}
              strokeWidth={1.2}
              strokeDasharray="4 4"
              label={{ value: "avg", position: "left", fill: MUTED, fontSize: 11, fontFamily: "JetBrains Mono, monospace" }}
            />
          )}
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  );
}
