'use client'

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

interface FunnelChartProps {
  data: { status: string; count: number }[]
}

const COLOURS: Record<string, string> = {
  'New':          '#94a3b8',
  'Contacted':    '#60a5fa',
  'Warm':         '#fbbf24',
  'Viewing Set':  '#34d399',
  'Viewing Done': '#10b981',
  'Reserved':     '#059669',
}

export function FunnelChart({ data }: FunnelChartProps) {
  return (
    <div className="bg-white rounded-lg border p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">Pipeline Funnel</h3>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
          <XAxis dataKey="status" tick={{ fontSize: 11 }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
          <Tooltip />
          <Bar dataKey="count" radius={[4, 4, 0, 0]}>
            {data.map(entry => (
              <Cell key={entry.status} fill={COLOURS[entry.status] ?? '#94a3b8'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
