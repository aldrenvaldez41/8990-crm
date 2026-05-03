'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { activityCreateSchema } from '@/lib/schemas'
import { z } from 'zod'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import type { AppConfig, Activity } from '@/lib/types'

type ActivityFormData = z.infer<typeof activityCreateSchema>
type ActivityWithLead = Activity & { lead: { fullName: string } | null }

interface ActivityModalProps {
  open: boolean
  onClose: () => void
  onSaved: () => void
  config: AppConfig
  leads: { id: number; fullName: string }[]
  activity?: ActivityWithLead | null
  isAdmin?: boolean
  onDelete?: () => void
}

export function ActivityModal({
  open,
  onClose,
  onSaved,
  config,
  leads,
  activity,
  isAdmin,
  onDelete,
}: ActivityModalProps) {
  const isEdit = !!activity
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm<ActivityFormData>({
    resolver: zodResolver(activityCreateSchema),
  })

  useEffect(() => {
    if (activity) {
      reset({
        leadId:       activity.leadId,
        agent:        activity.agent,
        activityType: activity.activityType,
        summary:      activity.summary ?? '',
        nextStep:     activity.nextStep ?? '',
        date:         new Date(activity.date).toISOString().split('T')[0],
      })
    } else {
      reset({ date: new Date().toISOString().split('T')[0] })
    }
  }, [activity, open, reset])

  async function onSubmit(data: ActivityFormData) {
    const url    = isEdit ? `/api/activities/${activity!.id}` : '/api/activities'
    const method = isEdit ? 'PUT' : 'POST'
    await fetch(url, {
      method,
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
          <DialogTitle>{isEdit ? 'Edit Activity' : 'Add Activity'}</DialogTitle>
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
            <Label>Date</Label>
            <Input type="date" {...register('date')} />
          </div>
          <div>
            <Label>Summary</Label>
            <Textarea {...register('summary')} rows={2} />
          </div>
          <div>
            <Label>Next Step</Label>
            <Textarea {...register('nextStep')} rows={2} />
          </div>
          <div className="flex items-center gap-2 pt-1">
            {isAdmin && isEdit && onDelete && (
              <Button type="button" variant="destructive" onClick={onDelete}>
                Delete
              </Button>
            )}
            <div className="ml-auto flex gap-2">
              <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Saving…' : isEdit ? 'Save Changes' : 'Add Activity'}
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
