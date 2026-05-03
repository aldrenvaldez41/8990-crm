'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { Lead } from '@/lib/types'

function getRowClass(lead: Lead): string {
  if (lead.leadScore >= 70) return 'bg-orange-100'
  switch (lead.status) {
    case 'Reserved':     return 'bg-green-100'
    case 'Warm':         return 'bg-yellow-100'
    case 'Viewing Set':  return 'bg-blue-100'
    case 'Viewing Done': return 'bg-blue-200'
    case 'Lost':         return 'bg-red-100'
    default:             return ''
  }
}

interface LeadsTableProps {
  leads: (Lead & { _count: { activities: number } })[]
  onEdit: (lead: Lead) => void
  onLogActivity: (lead: Lead) => void
  isAdmin: boolean
  selectedIds: Set<number>
  onToggleSelect: (id: number) => void
  onToggleAll: () => void
  onDeleteOne: (lead: Lead) => void
  onBulkDelete: () => void
}

export function LeadsTable({
  leads,
  onEdit,
  onLogActivity,
  isAdmin,
  selectedIds,
  onToggleSelect,
  onToggleAll,
  onDeleteOne,
  onBulkDelete,
}: LeadsTableProps) {
  if (leads.length === 0) {
    return <p className="text-sm text-gray-500 py-8 text-center">No leads found.</p>
  }

  const allSelected = leads.length > 0 && leads.every(l => selectedIds.has(l.id))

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
            onClick={() => leads.forEach(l => selectedIds.has(l.id) && onToggleSelect(l.id))}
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
              {['Name','Mobile','Project','Source','Status','Agent','Timeline','Score','Next Follow-up','Actions'].map(h => (
                <th key={h} className="text-left px-3 py-2 text-xs font-semibold text-gray-600 whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {leads.map(lead => (
              <tr
                key={lead.id}
                className={`border-b last:border-0 cursor-pointer hover:brightness-95 transition-all ${getRowClass(lead)}`}
                onClick={() => onEdit(lead)}
              >
                {isAdmin && (
                  <td className="px-3 py-2" onClick={e => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={selectedIds.has(lead.id)}
                      onChange={() => onToggleSelect(lead.id)}
                      className="cursor-pointer"
                    />
                  </td>
                )}
                <td className="px-3 py-2 font-medium whitespace-nowrap">
                  {lead.leadScore >= 70 && <span className="mr-1">🔥</span>}
                  {lead.fullName}
                </td>
                <td className="px-3 py-2 whitespace-nowrap">{lead.mobile}</td>
                <td className="px-3 py-2 max-w-[160px] truncate">{lead.project}</td>
                <td className="px-3 py-2">{lead.source}</td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <Badge variant="outline">{lead.status}</Badge>
                </td>
                <td className="px-3 py-2">{lead.assignedTo}</td>
                <td className="px-3 py-2 whitespace-nowrap">{lead.buyingTimeline}</td>
                <td className="px-3 py-2 font-mono">{lead.leadScore}</td>
                <td className="px-3 py-2 whitespace-nowrap">
                  {lead.nextFollowUpDate
                    ? new Date(lead.nextFollowUpDate).toLocaleDateString()
                    : '—'}
                </td>
                <td className="px-3 py-2" onClick={e => e.stopPropagation()}>
                  <div className="flex gap-1">
                    <Button size="sm" variant="outline" onClick={() => onLogActivity(lead)}>
                      Log
                    </Button>
                    {isAdmin && (
                      <Button size="sm" variant="destructive" onClick={() => onDeleteOne(lead)}>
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
