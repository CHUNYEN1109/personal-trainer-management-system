type Stat = {
  label: string;
  value: number | string;
  detail?: string;
};

/** A row of condensed numbers in one panel, separated by steel hairlines. */
export function StatRow({ stats, loading = false }: { stats: Stat[]; loading?: boolean }) {
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-panel)] border border-steel bg-steel lg:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label} className="bg-chalk p-5">
          <dt className="text-[13px] text-ink-soft">{stat.label}</dt>
          <dd className="mt-1 flex items-baseline gap-2">
            <span className="numerals text-[38px] leading-none">{loading ? "–" : stat.value}</span>
            {stat.detail && !loading && (
              <span className="text-[13px] text-ink-soft">{stat.detail}</span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
