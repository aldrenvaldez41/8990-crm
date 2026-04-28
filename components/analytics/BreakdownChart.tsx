'use client'

import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface BreakdownChartProps {
  title: string
  data: { name: string; total: number; reservations: number }[]
}

export function BreakdownChart({ title, data }: BreakdownChartProps) {
  const chartData = data.map(d => ({ name: d.name.split(' - ')[0], total: d.total, reservations: d.reservations }))
  return (
    <div className="bg-white rounded-lg border p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">{title}</h3>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
          <XAxis dataKey="name" tick={{ fontSize: 10 }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
          <Tooltip />
          <Legend />
          <Bar dataKey="total"        fill="#94a3b8" name="Total Leads"  radius={[4,4,0,0]} />
          <Bar dataKey="reservations" fill="#059669" name="Reservations" radius={[4,4,0,0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
