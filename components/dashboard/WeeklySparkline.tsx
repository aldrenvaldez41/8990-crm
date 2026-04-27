'use client'

import { LineChart, Line, XAxis, Tooltip, ResponsiveContainer } from 'recharts'

interface WeeklySparklineProps {
  data: { day: string; count: number }[]
}

export function WeeklySparkline({ data }: WeeklySparklineProps) {
  return (
    <div className="bg-white rounded-lg border p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">New Leads — Last 7 Days</h3>
      <ResponsiveContainer width="100%" height={100}>
        <LineChart data={data}>
          <XAxis dataKey="day" tick={{ fontSize: 11 }} />
          <Tooltip />
          <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
