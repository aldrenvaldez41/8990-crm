'use client'

import { useEffect, useState } from 'react'
import type { Lead } from '@/lib/types'

export function WeeklyReport() {
  const [upcomingLeads, setUpcomingLeads] = useState<Lead[]>([])
  const [dashData, setDashData] = useState<{
    kpi: { totalLeads: number; hotLeads: number; dueToday: number; reservations: number }
  } | null>(null)

  useEffect(() => {
    fetch('/api/dashboard').then(r => r.json()).then(setDashData)
    fetch('/api/leads').then(r => r.json()).then((leads: Lead[]) => {
      const today = new Date(); today.setHours(0, 0, 0, 0)
      const in30  = new Date(today); in30.setDate(in30.getDate() + 30)
      setUpcomingLeads(
        leads
          .filter(l => l.nextFollowUpDate && new Date(l.nextFollowUpDate) >= today && new Date(l.nextFollowUpDate) <= in30)
          .sort((a, b) => new Date(a.nextFollowUpDate!).getTime() - new Date(b.nextFollowUpDate!).getTime())
      )
    })
  }, [])

  const pipelineCards = dashData ? [
    { label: 'Total Leads',  value: dashData.kpi.totalLeads   },
    { label: 'Hot Leads',    value: dashData.kpi.hotLeads     },
    { label: 'Due Today',    value: dashData.kpi.dueToday     },
    { label: 'Reservations', value: dashData.kpi.reservations },
  ] : []

  return (
    <div className="space-y-6">
      {dashData && (
        <div className="bg-white border rounded-lg p-6">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Pipeline Health (Live)</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {pipelineCards.map(c => (
              <div key={c.label} className="bg-gray-50 rounded p-3">
                <p className="text-xs text-gray-500">{c.label}</p>
                <p className="text-2xl font-bold text-slate-800">{c.value}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white border rounded-lg p-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">30-Day Follow-up Calendar</h2>
        {upcomingLeads.length === 0 ? (
          <p className="text-sm text-gray-500">No follow-ups scheduled in the next 30 days.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[400px]">
              <thead className="border-b">
                <tr className="text-left text-gray-500">
                  <th className="pb-2">Date</th>
                  <th className="pb-2">Lead</th>
                  <th className="pb-2">Agent</th>
                  <th className="pb-2">Status</th>
                  <th className="pb-2">Project</th>
                </tr>
              </thead>
              <tbody>
                {upcomingLeads.map(l => (
                  <tr key={l.id} className="border-b last:border-0">
                    <td className="py-2 font-mono text-sm">
                      {new Date(l.nextFollowUpDate!).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', weekday: 'short' })}
                    </td>
                    <td className="py-2 font-medium">{l.fullName}</td>
                    <td className="py-2">{l.assignedTo}</td>
                    <td className="py-2">{l.status}</td>
                    <td className="py-2 max-w-[160px] truncate">{l.project}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
