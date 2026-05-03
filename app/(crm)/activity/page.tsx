'use client'

import { useEffect, useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { ActivityTable } from '@/components/activity/ActivityTable'
import { ActivityModal } from '@/components/activity/ActivityModal'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { useCurrentUser } from '@/lib/current-user-context'
import type { AppConfig, Activity } from '@/lib/types'

type ActivityWithLead = Activity & { lead: { fullName: string } | null }

export default function ActivityPage() {
  const { isAdmin } = useCurrentUser()

  const [activities, setActivities] = useState<ActivityWithLead[]>([])
  const [config, setConfig]         = useState<AppConfig | null>(null)
  const [leads, setLeads]           = useState<{ id: number; fullName: string }[]>([])
  const [agentFilter, setAgent]     = useState('')
  const [typeFilter, setType]       = useState('')
  const [dateFrom, setDateFrom]     = useState('')
  const [dateTo, setDateTo]         = useState('')
  const [showModal, setShowModal]   = useState(false)

  const [editActivity, setEditActivity]   = useState<ActivityWithLead | null>(null)
  const [selectedIds, setSelectedIds]     = useState<Set<number>>(new Set())
  const [pendingDelete, setPendingDelete] = useState<ActivityWithLead | null>(null)
  const [pendingBulk, setPendingBulk]     = useState(false)

  const loadActivities = useCallback(() => {
    const params = new URLSearchParams()
    if (agentFilter) params.set('agent', agentFilter)
    if (typeFilter)  params.set('activityType', typeFilter)
    if (dateFrom)    params.set('dateFrom', dateFrom)
    if (dateTo)      params.set('dateTo', dateTo)
    fetch(`/api/activities?${params}`)
      .then(r => r.json())
      .then(data => {
        setActivities(data)
        setSelectedIds(new Set())
      })
  }, [agentFilter, typeFilter, dateFrom, dateTo])

  useEffect(() => {
    fetch('/api/config').then(r => r.json()).then(setConfig)
    fetch('/api/leads').then(r => r.json()).then((data) =>
      setLeads(data.map((l: { id: number; fullName: string }) => ({ id: l.id, fullName: l.fullName })))
    )
  }, [])

  useEffect(() => { loadActivities() }, [loadActivities])

  function toggleSelect(id: number) {
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) { next.delete(id) } else { next.add(id) }
      return next
    })
  }

  function toggleAll() {
    if (activities.every(a => selectedIds.has(a.id))) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(activities.map(a => a.id)))
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return
    await fetch(`/api/activities/${pendingDelete.id}`, { method: 'DELETE' })
    setPendingDelete(null)
    loadActivities()
  }

  async function confirmBulkDelete() {
    await Promise.all(Array.from(selectedIds).map(id =>
      fetch(`/api/activities/${id}`, { method: 'DELETE' })
    ))
    setPendingBulk(false)
    loadActivities()
  }

  function handleDeleteFromModal() {
    if (!editActivity) return
    const activity = editActivity
    setEditActivity(null)
    setPendingDelete(activity)
  }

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

      <ActivityTable
        activities={activities}
        isAdmin={isAdmin}
        selectedIds={selectedIds}
        onToggleSelect={toggleSelect}
        onToggleAll={toggleAll}
        onEdit={setEditActivity}
        onDeleteOne={setPendingDelete}
        onBulkDelete={() => setPendingBulk(true)}
      />

      <ActivityModal
        open={showModal || !!editActivity}
        onClose={() => { setShowModal(false); setEditActivity(null) }}
        onSaved={loadActivities}
        config={config}
        leads={leads}
        activity={editActivity}
        isAdmin={isAdmin}
        onDelete={handleDeleteFromModal}
      />

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete activity?"
        description={`Delete this ${pendingDelete?.activityType} activity for ${pendingDelete?.lead?.fullName ?? 'this lead'}? This cannot be undone.`}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
      <ConfirmDialog
        open={pendingBulk}
        title={`Delete ${selectedIds.size} activities?`}
        description="This will permanently delete the selected activities. This cannot be undone."
        onConfirm={confirmBulkDelete}
        onCancel={() => setPendingBulk(false)}
      />
    </div>
  )
}
