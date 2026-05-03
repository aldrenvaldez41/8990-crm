'use client'

import { useEffect, useState } from 'react'
import { KpiCards } from '@/components/dashboard/KpiCards'
import { FunnelChart } from '@/components/dashboard/FunnelChart'
import { AgentTable } from '@/components/dashboard/AgentTable'
import { WeeklySparkline } from '@/components/dashboard/WeeklySparkline'

interface DashboardData {
  kpi: { totalLeads: number; dueToday: number; hotLeads: number; reservations: number; lost: number }
  funnel: { status: string; count: number }[]
  agentStats: { agent: string; leads: number; reservations: number; conversion: number }[]
  weeklyData: { day: string; count: number }[]
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)

  useEffect(() => {
    fetch('/api/dashboard').then(r => r.json()).then(setData)
  }, [])

  if (!data) return <p className="text-sm text-gray-500">Loading…</p>

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
      <KpiCards {...data.kpi} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FunnelChart data={data.funnel} />
        <div className="space-y-4">
          <AgentTable stats={data.agentStats} />
          <WeeklySparkline data={data.weeklyData} />
        </div>
      </div>
    </div>
  )
}
