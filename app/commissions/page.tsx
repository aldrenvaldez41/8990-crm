'use client'

import { useEffect, useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { CommissionsTable } from '@/components/commissions/CommissionsTable'
import { CommissionModal } from '@/components/commissions/CommissionModal'
import type { AppConfig } from '@/lib/types'
import type { Commission } from '@prisma/client'

export default function CommissionsPage() {
  const [commissions, setCommissions] = useState<Commission[]>([])
  const [config, setConfig]           = useState<AppConfig | null>(null)
  const [leads, setLeads]             = useState<{ id: number; fullName: string }[]>([])
  const [showModal, setShowModal]     = useState(false)
  const [editCommission, setEdit]     = useState<Commission | null>(null)

  const loadCommissions = useCallback(() => {
    fetch('/api/commissions').then(r => r.json()).then(setCommissions)
  }, [])

  useEffect(() => {
    fetch('/api/config').then(r => r.json()).then(setConfig)
    fetch('/api/leads').then(r => r.json()).then((data) =>
      setLeads(data.map((l: { id: number; fullName: string }) => ({ id: l.id, fullName: l.fullName })))
    )
    loadCommissions()
  }, [loadCommissions])

  if (!config) return <p className="text-sm text-gray-500">Loading…</p>

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">Commissions</h1>
        <Button onClick={() => setShowModal(true)}>+ Add Commission</Button>
      </div>
      <CommissionsTable commissions={commissions} onEdit={setEdit} />
      <CommissionModal
        open={showModal || !!editCommission}
        onClose={() => { setShowModal(false); setEdit(null) }}
        onSaved={loadCommissions}
        commission={editCommission}
        config={config}
        leads={leads}
      />
    </div>
  )
}
