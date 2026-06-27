'use client';

import { ResponsiveContainer, BarChart, Bar, XAxis, Tooltip, Cell } from 'recharts';

export interface ActivityPoint {
  day: string; // short label, e.g. "Mon"
  count: number;
}

// Two-week activity histogram. Bars lean cyan when there was movement, fade to
// edge-grey on quiet days, so the shape of the week reads at a glance.
export function ActivityChart({ data }: { data: ActivityPoint[] }) {
  const hasActivity = data.some((d) => d.count > 0);

  return (
    <div className="rounded-xl border border-edge bg-surface p-4">
      <p className="text-xs uppercase tracking-wide text-slate-500">Activity, last 14 days</p>
      <div className="mt-3 h-32">
        {hasActivity ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
              <XAxis
                dataKey="day"
                tick={{ fill: '#64748b', fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                interval={1}
              />
              <Tooltip
                cursor={{ fill: '#33415533' }}
                contentStyle={{
                  background: '#0F172A',
                  border: '1px solid #334155',
                  borderRadius: 8,
                  fontSize: 12,
                }}
                labelStyle={{ color: '#94a3b8' }}
              />
              <Bar dataKey="count" radius={[3, 3, 0, 0]}>
                {data.map((d, i) => (
                  <Cell key={i} fill={d.count > 0 ? '#22D3EE' : '#334155'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-500">
            No activity recorded yet.
          </div>
        )}
      </div>
    </div>
  );
}
