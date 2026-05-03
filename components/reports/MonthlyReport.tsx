'use client'

import { useState, useEffect } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface CrmMetrics {
  totalLeads: number
  newLeads: number
  reservations: number
  lost: number
  hotLeads: number
}

export function MonthlyReport() {
  const [adSpend, setAdSpend]         = useState('')
  const [impressions, setImpressions] = useState('')
  const [clicks, setClicks]           = useState('')
  const [leads, setLeads]             = useState('')
  const [metrics, setMetrics]         = useState<CrmMetrics | null>(null)

  useEffect(() => {
    fetch(`/api/analytics?range=thisMonth`).then(r => r.json()).then(data => {
      const total        = data.bySource.reduce((s: number, r: { total: number }) => s + r.total, 0)
      const reservations = data.bySource.reduce((s: number, r: { reservations: number }) => s + r.reservations, 0)
      setMetrics({ totalLeads: total, newLeads: total, reservations, lost: 0, hotLeads: 0 })
    })
    fetch('/api/dashboard').then(r => r.json()).then(d => {
      setMetrics(prev => prev ? { ...prev, hotLeads: d.kpi.hotLeads, lost: d.kpi.lost } : prev)
    })
  }, [])

  const cpl = adSpend && leads ? `₱${(parseFloat(adSpend) / parseInt(leads)).toFixed(0)}` : '—'

  return (
    <div className="space-y-6">
      <div className="bg-white border rounded-lg p-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Ad Campaign Data (Manual Input)</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <Label>Ad Spend (₱)</Label>
            <Input type="number" value={adSpend} onChange={e => setAdSpend(e.target.value)} placeholder="0" />
          </div>
          <div>
            <Label>Impressions</Label>
            <Input type="number" value={impressions} onChange={e => setImpressions(e.target.value)} placeholder="0" />
          </div>
          <div>
            <Label>Clicks</Label>
            <Input type="number" value={clicks} onChange={e => setClicks(e.target.value)} placeholder="0" />
          </div>
          <div>
            <Label>Leads from Ads</Label>
            <Input type="number" value={leads} onChange={e => setLeads(e.target.value)} placeholder="0" />
          </div>
        </div>
        <div className="mt-4 p-3 bg-gray-50 rounded-md">
          <p className="text-sm text-gray-600">Cost Per Lead: <strong>{cpl}</strong></p>
        </div>
      </div>

      <div className="bg-white border rounded-lg p-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">CRM Metrics — This Month (Auto)</h2>
        {!metrics ? <p className="text-sm text-gray-500">Loading…</p> : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Total Leads',  value: metrics.totalLeads   },
              { label: 'Reservations', value: metrics.reservations },
              { label: 'Hot Leads',    value: metrics.hotLeads     },
              { label: 'Lost',         value: metrics.lost         },
            ].map(c => (
              <div key={c.label} className="bg-gray-50 rounded p-3">
                <p className="text-xs text-gray-500">{c.label}</p>
                <p className="text-2xl font-bold text-slate-800">{c.value}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
