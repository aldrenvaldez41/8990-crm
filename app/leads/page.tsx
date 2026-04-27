'use client'

import { useEffect, useState, useCallback } from 'react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { LeadsTable } from '@/components/leads/LeadsTable'
import { LeadModal } from '@/components/leads/LeadModal'
import { ActivityLogModal } from '@/components/leads/ActivityLogModal'
import type { AppConfig } from '@/lib/types'
import type { Lead } from '@prisma/client'

type LeadWithCount = Lead & { _count: { activities: number } }

export default function LeadsPage() {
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

  const loadLeads = useCallback(() => {
    const params = new URLSearchParams()
    if (tab !== 'all') params.set('tab', tab)
    if (statusFilter)  params.set('status',     statusFilter)
    if (projectFilter) params.set('project',    projectFilter)
    if (agentFilter)   params.set('assignedTo', agentFilter)
    if (sourceFilter)  params.set('source',     sourceFilter)
    fetch(`/api/leads?${params}`).then(r => r.json()).then(setLeads)
  }, [tab, statusFilter, projectFilter, agentFilter, sourceFilter])

  useEffect(() => {
    fetch('/api/config').then(r => r.json()).then(setConfig)
  }, [])

  useEffect(() => { loadLeads() }, [loadLeads])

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
          />
        </TabsContent>
      </Tabs>

      <LeadModal
        open={showAddLead || !!editLead}
        onClose={() => { setShowAddLead(false); setEditLead(null) }}
        onSaved={loadLeads}
        lead={editLead}
        config={config}
      />
      <ActivityLogModal
        open={!!activityLead}
        onClose={() => setActivityLead(null)}
        onSaved={loadLeads}
        lead={activityLead}
        config={config}
      />
    </div>
  )
}
