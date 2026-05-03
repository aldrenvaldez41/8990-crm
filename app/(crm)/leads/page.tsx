'use client'

import { useEffect, useState, useCallback } from 'react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { LeadsTable } from '@/components/leads/LeadsTable'
import { LeadModal } from '@/components/leads/LeadModal'
import { ActivityLogModal } from '@/components/leads/ActivityLogModal'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { useCurrentUser } from '@/lib/current-user-context'
import type { AppConfig, Lead } from '@/lib/types'

type LeadWithCount = Lead & { _count: { activities: number } }

export default function LeadsPage() {
  const { isAdmin } = useCurrentUser()

  const [leads, setLeads]           = useState<LeadWithCount[]>([])
  const [config, setConfig]         = useState<AppConfig | null>(null)
  const [tab, setTab]               = useState('all')
  const [statusFilter, setStatus]   = useState('')
  const [projectFilter, setProject] = useState('')
  const [agentFilter, setAgent]     = useState('')
  const [sourceFilter, setSource]   = useState('')
  const [showAddLead, setShowAddLead]   = useState(false)
  const [editLead, setEditLead]         = useState<Lead | null>(null)
  const [activityLead, setActivityLead] = useState<Lead | null>(null)

  const [selectedIds, setSelectedIds]       = useState<Set<number>>(new Set())
  const [pendingDelete, setPendingDelete]   = useState<Lead | null>(null)
  const [pendingBulk, setPendingBulk]       = useState(false)

  const loadLeads = useCallback(() => {
    const params = new URLSearchParams()
    if (tab !== 'all') params.set('tab', tab)
    if (statusFilter)  params.set('status',     statusFilter)
    if (projectFilter) params.set('project',    projectFilter)
    if (agentFilter)   params.set('assignedTo', agentFilter)
    if (sourceFilter)  params.set('source',     sourceFilter)
    fetch(`/api/leads?${params}`).then(r => r.json()).then(data => {
      setLeads(data)
      setSelectedIds(new Set())
    })
  }, [tab, statusFilter, projectFilter, agentFilter, sourceFilter])

  useEffect(() => {
    fetch('/api/config').then(r => r.json()).then(setConfig)
  }, [])

  useEffect(() => { loadLeads() }, [loadLeads])

  function toggleSelect(id: number) {
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) { next.delete(id) } else { next.add(id) }
      return next
    })
  }

  function toggleAll() {
    if (leads.every(l => selectedIds.has(l.id))) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(leads.map(l => l.id)))
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return
    await fetch(`/api/leads/${pendingDelete.id}`, { method: 'DELETE' })
    setPendingDelete(null)
    loadLeads()
  }

  async function confirmBulkDelete() {
    await Promise.all(Array.from(selectedIds).map(id =>
      fetch(`/api/leads/${id}`, { method: 'DELETE' })
    ))
    setPendingBulk(false)
    loadLeads()
  }

  function handleDeleteFromModal() {
    if (!editLead) return
    const lead = editLead
    setEditLead(null)
    setShowAddLead(false)
    setPendingDelete(lead)
  }

  if (!config) return <p className="text-sm text-gray-500">Loading…</p>

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">Leads</h1>
        <Button onClick={() => setShowAddLead(true)}>+ Add Lead</Button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        <select value={statusFilter} onChange={e => setStatus(e.target.value)}
          className="border rounded px-2 py-1 text-sm">
          <option value="">All Statuses</option>
          {config.statuses.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={projectFilter} onChange={e => setProject(e.target.value)}
          className="border rounded px-2 py-1 text-sm">
          <option value="">All Projects</option>
          {config.projects.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
        <select value={agentFilter} onChange={e => setAgent(e.target.value)}
          className="border rounded px-2 py-1 text-sm">
          <option value="">All Agents</option>
          {config.agents.map(a => <option key={a} value={a}>{a}</option>)}
        </select>
        <select value={sourceFilter} onChange={e => setSource(e.target.value)}
          className="border rounded px-2 py-1 text-sm">
          <option value="">All Sources</option>
          {config.sources.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="all">All Leads</TabsTrigger>
          <TabsTrigger value="dueToday">Due Today</TabsTrigger>
          <TabsTrigger value="hot">🔥 Hot Leads</TabsTrigger>
        </TabsList>
        <TabsContent value={tab} className="mt-4">
          <LeadsTable
            leads={leads}
            onEdit={setEditLead}
            onLogActivity={setActivityLead}
            isAdmin={isAdmin}
            selectedIds={selectedIds}
            onToggleSelect={toggleSelect}
            onToggleAll={toggleAll}
            onDeleteOne={setPendingDelete}
            onBulkDelete={() => setPendingBulk(true)}
          />
        </TabsContent>
      </Tabs>

      <LeadModal
        open={showAddLead || !!editLead}
        onClose={() => { setShowAddLead(false); setEditLead(null) }}
        onSaved={loadLeads}
        lead={editLead}
        config={config}
        isAdmin={isAdmin}
        onDelete={handleDeleteFromModal}
      />
      <ActivityLogModal
        open={!!activityLead}
        onClose={() => setActivityLead(null)}
        onSaved={loadLeads}
        lead={activityLead}
        config={config}
      />

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete lead?"
        description={`This will permanently delete "${pendingDelete?.fullName}" and all their activities. This cannot be undone.`}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
      <ConfirmDialog
        open={pendingBulk}
        title={`Delete ${selectedIds.size} leads?`}
        description="This will permanently delete the selected leads and all their activities. This cannot be undone."
        onConfirm={confirmBulkDelete}
        onCancel={() => setPendingBulk(false)}
      />
    </div>
  )
}
