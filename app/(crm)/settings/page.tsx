'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { AppConfig } from '@/lib/types'

function EditableList({
  label, items, onChange,
}: { label: string; items: string[]; onChange: (items: string[]) => void }) {
  function update(i: number, val: string) {
    const next = [...items]; next[i] = val; onChange(next)
  }
  function remove(i: number) { onChange(items.filter((_, idx) => idx !== i)) }
  function add()              { onChange([...items, '']) }
  return (
    <div>
      <Label className="mb-1 block">{label}</Label>
      <div className="space-y-1">
        {items.map((item, i) => (
          <div key={i} className="flex gap-2">
            <Input value={item} onChange={e => update(i, e.target.value)} className="flex-1" />
            <Button type="button" variant="outline" size="sm" onClick={() => remove(i)}>✕</Button>
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" onClick={add}>+ Add</Button>
      </div>
    </div>
  )
}

export default function SettingsPage() {
  const [config, setConfig] = useState<AppConfig | null>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved]   = useState(false)

  useEffect(() => {
    fetch('/api/config').then(r => r.json()).then(setConfig)
  }, [])

  async function handleSave() {
    setSaving(true)
    await fetch('/api/config', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  if (!config) return <p className="text-sm text-gray-500">Loading…</p>

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-xl font-bold text-gray-900">Settings</h1>

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
        ⚠️ Changing these values affects dropdowns across the entire app. Existing records are not updated.
      </div>

      <div className="bg-white border rounded-lg p-6 space-y-6">
        <div>
          <Label>Budget Threshold (₱/month)</Label>
          <Input
            type="number"
            value={config.budgetThreshold}
            onChange={e => setConfig({ ...config, budgetThreshold: parseInt(e.target.value) })}
            className="max-w-xs mt-1"
          />
          <p className="text-xs text-gray-500 mt-1">Leads with monthly budget ≥ this value score +15 points.</p>
        </div>

        <EditableList label="Agents"   items={config.agents}
          onChange={agents   => setConfig({ ...config, agents })} />
        <EditableList label="Projects" items={config.projects}
          onChange={projects => setConfig({ ...config, projects })} />
        <EditableList label="Sources"  items={config.sources}
          onChange={sources  => setConfig({ ...config, sources })} />

        <div className="pt-2 flex items-center gap-3">
          <Button onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save Settings'}
          </Button>
          {saved && <p className="text-sm text-green-600">Saved!</p>}
        </div>
      </div>
    </div>
  )
}
