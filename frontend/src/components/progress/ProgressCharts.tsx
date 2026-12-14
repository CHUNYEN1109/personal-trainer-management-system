"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ProgressRecord } from "@/lib/api/api";

type Metric = {
  key: "weight" | "bodyFat";
  title: string;
  unit: string;
};

const metrics: Metric[] = [
  { key: "weight", title: "Weight", unit: " kg" },
  { key: "bodyFat", title: "Body fat", unit: "%" },
];

const shortDate = new Intl.DateTimeFormat("en-IE", { day: "numeric", month: "short" });

function formatChange(change: number, unit: string) {
  const rounded = Math.round(change * 10) / 10;
  if (rounded === 0) return "No change since first check-in";
  return `${rounded > 0 ? "+" : "−"}${Math.abs(rounded)}${unit} since first check-in`;
}

/**
 * Weight and body fat as two separate small charts (different units never
 * share an axis). One ink series each, recessive grid, hover tooltip.
 */
export function ProgressCharts({ records }: { records: ProgressRecord[] }) {
  const sorted = [...records].sort(
    (first, second) =>
      new Date(first.recordedAt).getTime() - new Date(second.recordedAt).getTime(),
  );

  const data = sorted.map((record) => ({
    date: shortDate.format(new Date(record.recordedAt)),
    weight: record.weight,
    bodyFat: record.bodyFat,
  }));

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {metrics.map((metric) => {
        const values = data
          .map((point) => point[metric.key])
          .filter((value): value is number => value !== null);
        const latest = values.at(-1);
        const first = values[0];

        return (
          <figure key={metric.key} className="rounded-[var(--radius-panel)] border border-steel bg-chalk p-5">
            <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-[15px] font-semibold text-ink-soft">{metric.title}</span>
              {latest !== undefined && values.length > 1 && (
                <span className="text-[13px] text-ink-soft">
                  {formatChange(latest - first, metric.unit)}
                </span>
              )}
            </figcaption>
            <p className="numerals mt-1 text-[38px] leading-none">
              {latest !== undefined ? `${latest}${metric.unit}` : "–"}
            </p>

            {values.length < 2 ? (
              <p className="mt-4 text-[14px] text-ink-soft">
                {values.length === 0
                  ? "Not recorded yet."
                  : "One check-in so far. The trend line appears after the next one."}
              </p>
            ) : (
              <div className="mt-4 h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                    <CartesianGrid stroke="var(--steel)" strokeOpacity={0.5} vertical={false} />
                    <XAxis
                      dataKey="date"
                      tick={{ fill: "var(--ink-soft)", fontSize: 12 }}
                      tickLine={false}
                      axisLine={{ stroke: "var(--steel)" }}
                      minTickGap={16}
                    />
                    <YAxis
                      domain={["auto", "auto"]}
                      tick={{ fill: "var(--ink-soft)", fontSize: 12 }}
                      tickLine={false}
                      axisLine={false}
                      tickCount={4}
                      tickFormatter={(value: number) => String(Math.round(value * 10) / 10)}
                      width={44}
                    />
                    <Tooltip
                      cursor={{ stroke: "var(--ink-soft)", strokeDasharray: "3 3" }}
                      formatter={(value) => [`${value}${metric.unit}`, metric.title]}
                      contentStyle={{
                        background: "var(--chalk)",
                        border: "1px solid var(--steel)",
                        borderRadius: 6,
                        color: "var(--ink)",
                        fontSize: 13,
                      }}
                      labelStyle={{ color: "var(--ink-soft)" }}
                    />
                    <Line
                      type="linear"
                      dataKey={metric.key}
                      name={metric.title}
                      stroke="var(--ink)"
                      strokeWidth={2}
                      dot={{ r: 4, fill: "var(--ink)", stroke: "var(--chalk)", strokeWidth: 2 }}
                      activeDot={{ r: 6, fill: "var(--ink)", stroke: "var(--chalk)", strokeWidth: 2 }}
                      connectNulls
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </figure>
        );
      })}
    </div>
  );
}

/** Check-in history: newest first, coach notes set off with a rule. */
export function ProgressHistory({
  records,
  showClient = false,
}: {
  records: ProgressRecord[];
  showClient?: boolean;
}) {
  const sorted = [...records].sort(
    (first, second) =>
      new Date(second.recordedAt).getTime() - new Date(first.recordedAt).getTime(),
  );
  const fullDate = new Intl.DateTimeFormat("en-IE", { dateStyle: "medium" });

  return (
    <ul className="divide-y divide-steel">
      {sorted.map((record) => (
        <li key={record.id} className="px-5 py-4">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <p className="font-semibold">
              {fullDate.format(new Date(record.recordedAt))}
              {showClient && (
                <span className="font-normal text-ink-soft">, {record.clientEmail}</span>
              )}
            </p>
            <p className="flex gap-5 text-[14px] text-ink-soft">
              <span>
                Weight{" "}
                <span className="numerals text-[17px] text-ink">
                  {record.weight !== null ? `${record.weight} kg` : "–"}
                </span>
              </span>
              <span>
                Body fat{" "}
                <span className="numerals text-[17px] text-ink">
                  {record.bodyFat !== null ? `${record.bodyFat}%` : "–"}
                </span>
              </span>
            </p>
          </div>
          {record.dietSuggestion && (
            <p className="mt-2 max-w-[70ch] border-l-2 border-steel pl-3 text-[14px] text-ink-soft">
              {record.dietSuggestion}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
