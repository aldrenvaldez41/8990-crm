'use client'

import type { Commission } from '@/lib/types'

interface CommissionsTableProps {
  commissions: Commission[]
  onEdit: (c: Commission) => void
}

export function CommissionsTable({ commissions, onEdit }: CommissionsTableProps) {
  const totalExpected = commissions.reduce((s, c) => s + c.expectedCommission, 0)
  const totalReceived = commissions
    .filter(c => c.status === 'Received')
    .reduce((s, c) => s + c.expectedCommission, 0)
  const outstanding = totalExpected - totalReceived

  const fmt = (n: number) => `₱${n.toLocaleString()}`

  return (
    <div className="space-y-2">
      <div className="flex gap-3 flex-wrap">
        <div className="bg-white border rounded-lg px-4 py-3">
          <p className="text-xs text-gray-500">Total Expected</p>
          <p className="text-lg font-bold text-slate-800">{fmt(totalExpected)}</p>
        </div>
        <div className="bg-white border rounded-lg px-4 py-3">
          <p className="text-xs text-gray-500">Total Received</p>
          <p className="text-lg font-bold text-green-600">{fmt(totalReceived)}</p>
        </div>
        <div className="bg-white border rounded-lg px-4 py-3">
          <p className="text-xs text-gray-500">Outstanding</p>
          <p className="text-lg font-bold text-orange-600">{fmt(outstanding)}</p>
        </div>
      </div>
      <div className="overflow-x-auto rounded-lg border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              {['Lead','Project','Unit Price','Commission %','Expected','Status','Date Received','Agent','Notes'].map(h => (
                <th key={h} className="text-left px-3 py-2 text-xs font-semibold text-gray-600 whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {commissions.map(c => (
              <tr key={c.id} className="border-b last:border-0 cursor-pointer hover:bg-gray-50"
                onClick={() => onEdit(c)}>
                <td className="px-3 py-2 font-medium">{c.leadName}</td>
                <td className="px-3 py-2 max-w-[140px] truncate">{c.project}</td>
                <td className="px-3 py-2 whitespace-nowrap">{fmt(c.unitPrice)}</td>
                <td className="px-3 py-2">{c.commissionPct}%</td>
                <td className="px-3 py-2 font-medium whitespace-nowrap">{fmt(c.expectedCommission)}</td>
                <td className="px-3 py-2">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    c.status === 'Received'  ? 'bg-green-100 text-green-700'  :
                    c.status === 'Forfeited' ? 'bg-red-100 text-red-700'     :
                    'bg-yellow-100 text-yellow-700'
                  }`}>{c.status}</span>
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  {c.dateReceived ? new Date(c.dateReceived).toLocaleDateString() : '—'}
                </td>
                <td className="px-3 py-2">{c.agent}</td>
                <td className="px-3 py-2 max-w-[160px] truncate">{c.notes ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
