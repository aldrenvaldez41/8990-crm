'use client'

import { useEffect, useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { ActivityTable } from '@/components/activity/ActivityTable'
import { ActivityModal } from '@/components/activity/ActivityModal'
import type { AppConfig } from '@/lib/types'

export default function ActivityPage() {
  const [activities, setActivities] = useState([])
  const [config, setConfig]         = useState<AppConfig | null>(null)
  const [leads, setLeads]           = useState<{ id: number; fullName: string }[]>([])
  const [agentFilter, setAgent]     = useState('')
  const [typeFilter, setType]       = useState('')
  const [dateFrom, setDateFrom]     = useState('')
  const [dateTo, setDateTo]         = useState('')
  const [showModal, setShowModal]   = useState(false)

  const loadActivities = useCallback(() => {
    const params = new URLSearchParams()
    if (agentFilter) params.set('agent', agentFilter)
    if (typeFilter)  params.set('activityType', typeFilter)
    if (dateFrom)    params.set('dateFrom', dateFrom)
    if (dateTo)      params.set('dateTo', dateTo)
    fetch(`/api/activities?${params}`).then(r => r.json()).then(setActivities)
  }, [agentFilter, typeFilter, dateFrom, dateTo])

  useEffect(() => {
    fetch('/api/config').then(r => r.json()).then(setConfig)
    fetch('/api/leads').then(r => r.json()).then((data) =>
      setLeads(data.map((l: { id: number; fullName: string }) => ({ id: l.id, fullName: l.fullName })))
    )
  }, [])

  useEffect(() => { loadActivities() }, [loadActivities])

  if (!config) return <p className="text-sm text-gray-500">Loading…</p>

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">Activity Log</h1>
        <Button onClick={() => setShowModal(true)}>+ Add Activity</Button>
      </div>
      <div className="flex gap-2 flex-wrap">
        <select value={agentFilter} onChange={e => setAgent(e.target.value)}
          className="border rounded px-2 py-1 text-sm">
          <option value="">All Agents</option>
          {config.agents.map(a => <option key={a} value={a}>{a}</option>)}
        </select>
        <select value={typeFilter} onChange={e => setType(e.target.value)}
          className="border rounded px-2 py-1 text-sm">
          <option value="">All Types</option>
          {config.activityTypes.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
          className="border rounded px-2 py-1 text-sm" />
        <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
          className="border rounded px-2 py-1 text-sm" />
      </div>
      <ActivityTable activities={activities} />
      <ActivityModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onSaved={loadActivities}
        config={config}
        leads={leads}
      />
    </div>
  )
}
