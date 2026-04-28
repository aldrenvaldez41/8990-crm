'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { activityCreateSchema } from '@/lib/schemas'
import { z } from 'zod'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { AppConfig } from '@/lib/types'

type ActivityFormData = z.infer<typeof activityCreateSchema>

interface ActivityModalProps {
  open: boolean
  onClose: () => void
  onSaved: () => void
  config: AppConfig
  leads: { id: number; fullName: string }[]
}

export function ActivityModal({ open, onClose, onSaved, config, leads }: ActivityModalProps) {
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm<ActivityFormData>({
    resolver: zodResolver(activityCreateSchema),
  })

  async function onSubmit(data: ActivityFormData) {
    await fetch('/api/activities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    reset()
    onSaved()
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add Activity</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
          <div>
            <Label>Lead *</Label>
            <select {...register('leadId', { valueAsNumber: true })} className="w-full border rounded-md px-3 py-2 text-sm">
              <option value="">Select lead</option>
              {leads.map(l => <option key={l.id} value={l.id}>{l.fullName}</option>)}
            </select>
          </div>
          <div>
            <Label>Agent *</Label>
            <select {...register('agent')} className="w-full border rounded-md px-3 py-2 text-sm">
              <option value="">Select agent</option>
              {config.agents.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div>
            <Label>Activity Type *</Label>
            <select {...register('activityType')} className="w-full border rounded-md px-3 py-2 text-sm">
              <option value="">Select type</option>
              {config.activityTypes.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <Label>Summary</Label>
            <Textarea {...register('summary')} rows={2} />
          </div>
          <div>
            <Label>Next Step</Label>
            <Textarea {...register('nextStep')} rows={2} />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : 'Add Activity'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
