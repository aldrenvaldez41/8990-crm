'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { leadCreateSchema } from '@/lib/schemas'
import { z } from 'zod'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { AppConfig } from '@/lib/types'
import type { Lead } from '@/lib/types'

type LeadFormData = z.input<typeof leadCreateSchema>

interface LeadModalProps {
  open: boolean
  onClose: () => void
  onSaved: () => void
  lead?: Lead | null
  config: AppConfig
  isAdmin?: boolean
  onDelete?: () => void
}

export function LeadModal({ open, onClose, onSaved, lead, config, isAdmin, onDelete }: LeadModalProps) {
  const isEdit = !!lead
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<LeadFormData>({
    resolver: zodResolver(leadCreateSchema),
  })

  useEffect(() => {
    if (lead) {
      reset({
        fullName:         lead.fullName,
        mobile:           lead.mobile,
        fbProfile:        lead.fbProfile ?? '',
        source:           lead.source,
        campaign:         lead.campaign ?? '',
        project:          lead.project,
        workArea:         lead.workArea ?? '',
        rentingNow:       lead.rentingNow,
        budgetRange:      lead.budgetRange ?? '',
        budgetMonthly:    lead.budgetMonthly ?? undefined,
        buyingTimeline:   lead.buyingTimeline,
        status:           lead.status,
        lastContactDate:  lead.lastContactDate ? new Date(lead.lastContactDate).toISOString() : undefined,
        nextFollowUpDate: lead.nextFollowUpDate ? new Date(lead.nextFollowUpDate).toISOString() : undefined,
        preferredContact: lead.preferredContact ?? '',
        notes:            lead.notes ?? '',
        assignedTo:       lead.assignedTo,
        outcome:          lead.outcome ?? '',
      })
    } else {
      reset({ status: 'New', rentingNow: false })
    }
  }, [lead, reset])

  async function onSubmit(data: LeadFormData) {
    const url    = isEdit ? `/api/leads/${lead!.id}` : '/api/leads'
    const method = isEdit ? 'PUT' : 'POST'
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    onSaved()
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Lead' : 'Add Lead'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-2 gap-4 mt-2">
          <div>
            <Label>Full Name *</Label>
            <Input {...register('fullName')} />
            {errors.fullName && <p className="text-xs text-red-500">{errors.fullName.message}</p>}
          </div>
          <div>
            <Label>Mobile *</Label>
            <Input {...register('mobile')} />
          </div>
          <div>
            <Label>FB Profile</Label>
            <Input {...register('fbProfile')} />
          </div>
          <div>
            <Label>Source *</Label>
            <select {...register('source')} className="w-full border rounded-md px-3 py-2 text-sm">
              <option value="">Select source</option>
              {config.sources.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <Label>Campaign</Label>
            <Input {...register('campaign')} />
          </div>
          <div>
            <Label>Project *</Label>
            <select {...register('project')} className="w-full border rounded-md px-3 py-2 text-sm">
              <option value="">Select project</option>
              {config.projects.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <Label>Work Area</Label>
            <Input {...register('workArea')} />
          </div>
          <div>
            <Label>Budget Range</Label>
            <Input {...register('budgetRange')} />
          </div>
          <div>
            <Label>Monthly Budget (₱)</Label>
            <Input type="number" {...register('budgetMonthly', { valueAsNumber: true })} />
          </div>
          <div>
            <Label>Buying Timeline *</Label>
            <select {...register('buyingTimeline')} className="w-full border rounded-md px-3 py-2 text-sm">
              <option value="">Select timeline</option>
              {config.buyingTimelines.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <Label>Status</Label>
            <select {...register('status')} className="w-full border rounded-md px-3 py-2 text-sm">
              {config.statuses.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <Label>Assigned To *</Label>
            <select {...register('assignedTo')} className="w-full border rounded-md px-3 py-2 text-sm">
              <option value="">Select agent</option>
              {config.agents.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div>
            <Label>Preferred Contact</Label>
            <select {...register('preferredContact')} className="w-full border rounded-md px-3 py-2 text-sm">
              <option value="">Select</option>
              {config.preferredContacts.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <Label>Outcome</Label>
            <select {...register('outcome')} className="w-full border rounded-md px-3 py-2 text-sm">
              <option value="">Select</option>
              {config.outcomes.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
          <div>
            <Label>Last Contact Date</Label>
            <Input type="date" {...register('lastContactDate')} />
          </div>
          <div>
            <Label>Next Follow-up Date</Label>
            <Input type="date" {...register('nextFollowUpDate')} />
          </div>
          <div className="flex items-center gap-2 pt-4">
            <input type="checkbox" id="rentingNow" {...register('rentingNow')} />
            <Label htmlFor="rentingNow">Currently renting?</Label>
          </div>
          <div className="col-span-2">
            <Label>Notes</Label>
            <Textarea {...register('notes')} rows={3} />
          </div>
          <div className="col-span-2 flex items-center gap-2 pt-2">
            {isAdmin && isEdit && onDelete && (
              <Button type="button" variant="destructive" onClick={onDelete}>
                Delete Lead
              </Button>
            )}
            <div className="ml-auto flex gap-2">
              <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Saving…' : isEdit ? 'Save Changes' : 'Add Lead'}
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
