'use client'

import type { Activity } from '@prisma/client'

type ActivityWithLead = Activity & { lead: { fullName: string } | null }

export function ActivityTable({ activities }: { activities: ActivityWithLead[] }) {
  if (activities.length === 0) {
    return <p className="text-sm text-gray-500 py-8 text-center">No activities found.</p>
  }
  return (
    <div className="overflow-x-auto rounded-lg border bg-white">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b">
          <tr>
            {['Date','Lead','Agent','Type','Summary','Next Step'].map(h => (
              <th key={h} className="text-left px-3 py-2 text-xs font-semibold text-gray-600">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {activities.map(a => (
            <tr key={a.id} className="border-b last:border-0">
              <td className="px-3 py-2 whitespace-nowrap text-gray-500">
                {new Date(a.date).toLocaleDateString()}
              </td>
              <td className="px-3 py-2 font-medium">{a.lead?.fullName ?? '—'}</td>
              <td className="px-3 py-2">{a.agent}</td>
              <td className="px-3 py-2">{a.activityType}</td>
              <td className="px-3 py-2 max-w-[240px] truncate">{a.summary ?? '—'}</td>
              <td className="px-3 py-2 max-w-[240px] truncate">{a.nextStep ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
