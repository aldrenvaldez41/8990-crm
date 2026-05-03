'use client'

import { Button } from '@/components/ui/button'
import type { Activity } from '@/lib/types'

type ActivityWithLead = Activity & { lead: { fullName: string } | null }

interface ActivityTableProps {
  activities: ActivityWithLead[]
  isAdmin: boolean
  selectedIds: Set<number>
  onToggleSelect: (id: number) => void
  onToggleAll: () => void
  onEdit: (activity: ActivityWithLead) => void
  onDeleteOne: (activity: ActivityWithLead) => void
  onBulkDelete: () => void
}

export function ActivityTable({
  activities,
  isAdmin,
  selectedIds,
  onToggleSelect,
  onToggleAll,
  onEdit,
  onDeleteOne,
  onBulkDelete,
}: ActivityTableProps) {
  if (activities.length === 0) {
    return <p className="text-sm text-gray-500 py-8 text-center">No activities found.</p>
  }

  const allSelected = activities.length > 0 && activities.every(a => selectedIds.has(a.id))

  return (
    <div className="space-y-2">
      {isAdmin && selectedIds.size > 0 && (
        <div className="flex items-center gap-3 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-sm">
          <span className="text-red-700 font-medium">{selectedIds.size} selected</span>
          <Button size="sm" variant="destructive" onClick={onBulkDelete}>
            Delete selected
          </Button>
          <button
            className="ml-auto text-xs text-gray-500 hover:text-gray-700"
            onClick={() => activities.forEach(a => selectedIds.has(a.id) && onToggleSelect(a.id))}
          >
            Clear selection
          </button>
        </div>
      )}
      <div className="overflow-x-auto rounded-lg border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              {isAdmin && (
                <th className="px-3 py-2 w-8">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={onToggleAll}
                    className="cursor-pointer"
                  />
                </th>
              )}
              {['Date','Lead','Agent','Type','Summary','Next Step','Actions'].map(h => (
                <th key={h} className="text-left px-3 py-2 text-xs font-semibold text-gray-600">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {activities.map(a => (
              <tr key={a.id} className="border-b last:border-0">
                {isAdmin && (
                  <td className="px-3 py-2">
                    <input
                      type="checkbox"
                      checked={selectedIds.has(a.id)}
                      onChange={() => onToggleSelect(a.id)}
                      className="cursor-pointer"
                    />
                  </td>
                )}
                <td className="px-3 py-2 whitespace-nowrap text-gray-500">
                  {new Date(a.date).toLocaleDateString()}
                </td>
                <td className="px-3 py-2 font-medium">{a.lead?.fullName ?? '—'}</td>
                <td className="px-3 py-2">{a.agent}</td>
                <td className="px-3 py-2">{a.activityType}</td>
                <td className="px-3 py-2 max-w-[240px] truncate">{a.summary ?? '—'}</td>
                <td className="px-3 py-2 max-w-[240px] truncate">{a.nextStep ?? '—'}</td>
                <td className="px-3 py-2">
                  <div className="flex gap-1">
                    <Button size="sm" variant="outline" onClick={() => onEdit(a)}>
                      Edit
                    </Button>
                    {isAdmin && (
                      <Button size="sm" variant="destructive" onClick={() => onDeleteOne(a)}>
                        Delete
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
