'use client'

import { useEffect, useState, useCallback } from 'react'
import { BreakdownTable } from '@/components/analytics/BreakdownTable'
import { BreakdownChart } from '@/components/analytics/BreakdownChart'

interface AnalyticsData {
  bySource:  { name: string; total: number; contacted: number; viewingDone: number; reservations: number; conversion: number }[]
  byProject: { name: string; total: number; contacted: number; viewingDone: number; reservations: number; conversion: number }[]
}

export default function AnalyticsPage() {
  const [data, setData]   = useState<AnalyticsData | null>(null)
  const [range, setRange] = useState('all')

  const loadData = useCallback(() => {
    fetch(`/api/analytics?range=${range}`).then(r => r.json()).then(setData)
  }, [range])

  useEffect(() => { loadData() }, [loadData])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">Analytics</h1>
        <select value={range} onChange={e => setRange(e.target.value)}
          className="border rounded px-2 py-1 text-sm">
          <option value="all">All Time</option>
          <option value="thisMonth">This Month</option>
          <option value="lastMonth">Last Month</option>
        </select>
      </div>
      {!data ? <p className="text-sm text-gray-500">Loading…</p> : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <BreakdownTable title="By Source"    rows={data.bySource} />
            <BreakdownChart title="Source Chart" data={data.bySource} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <BreakdownTable title="By Project"    rows={data.byProject} />
            <BreakdownChart title="Project Chart" data={data.byProject} />
          </div>
        </>
      )}
    </div>
  )
}
