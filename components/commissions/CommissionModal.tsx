'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { commissionCreateSchema } from '@/lib/schemas'
import { z } from 'zod'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { AppConfig } from '@/lib/types'
import type { Commission } from '@prisma/client'

type CommissionFormData = z.infer<typeof commissionCreateSchema>

interface CommissionModalProps {
  open: boolean
  onClose: () => void
  onSaved: () => void
  commission?: Commission | null
  config: AppConfig
  leads: { id: number; fullName: string }[]
}

export function CommissionModal({ open, onClose, onSaved, commission, config, leads }: CommissionModalProps) {
  const isEdit = !!commission
  const { register, handleSubmit, reset, watch, setValue, formState: { isSubmitting } } = useForm<CommissionFormData>({
    resolver: zodResolver(commissionCreateSchema),
  })

  const unitPrice     = watch('unitPrice')
  const commissionPct = watch('commissionPct')

  useEffect(() => {
    if (unitPrice && commissionPct) {
      setValue('expectedCommission', parseFloat(((unitPrice * commissionPct) / 100).toFixed(2)))
    }
  }, [unitPrice, commissionPct, setValue])

  useEffect(() => {
    if (commission) {
      reset({
        leadId:             commission.leadId ?? undefined,
        leadName:           commission.leadName,
        project:            commission.project,
        unitPrice:          commission.unitPrice,
        commissionPct:      commission.commissionPct,
        expectedCommission: commission.expectedCommission,
        status:             commission.status,
        dateReceived:       commission.dateReceived ? new Date(commission.dateReceived).toISOString() : undefined,
        agent:              commission.agent,
        notes:              commission.notes ?? '',
      })
    } else {
      reset({ status: 'Expected' })
    }
  }, [commission, reset])

  async function onSubmit(data: CommissionFormData) {
    const url    = isEdit ? `/api/commissions/${commission!.id}` : '/api/commissions'
    const method = isEdit ? 'PUT' : 'POST'
    await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    onSaved()
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Commission' : 'Add Commission'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-2 gap-4 mt-2">
          <div>
            <Label>Lead (optional)</Label>
            <select {...register('leadId', { valueAsNumber: true })} className="w-full border rounded-md px-3 py-2 text-sm">
              <option value="">No lead linked</option>
              {leads.map(l => <option key={l.id} value={l.id}>{l.fullName}</option>)}
            </select>
          </div>
          <div>
            <Label>Lead Name *</Label>
            <Input {...register('leadName')} />
          </div>
          <div>
            <Label>Project *</Label>
            <select {...register('project')} className="w-full border rounded-md px-3 py-2 text-sm">
              <option value="">Select project</option>
              {config.projects.map(p => <option key={p} value={p}>{p}</option>)}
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
            <Label>Unit Price (₱) *</Label>
            <Input type="number" step="0.01" {...register('unitPrice', { valueAsNumber: true })} />
          </div>
          <div>
            <Label>Commission % *</Label>
            <Input type="number" step="0.01" {...register('commissionPct', { valueAsNumber: true })} />
          </div>
          <div>
            <Label>Expected Commission (₱)</Label>
            <Input type="number" step="0.01" readOnly
              {...register('expectedCommission', { valueAsNumber: true })}
              className="bg-gray-50" />
          </div>
          <div>
            <Label>Status</Label>
            <select {...register('status')} className="w-full border rounded-md px-3 py-2 text-sm">
              {config.commissionStatuses.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="col-span-2">
            <Label>Date Received</Label>
            <Input type="date" {...register('dateReceived')} />
          </div>
          <div className="col-span-2">
            <Label>Notes</Label>
            <Textarea {...register('notes')} rows={2} />
          </div>
          <div className="col-span-2 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : isEdit ? 'Save Changes' : 'Add Commission'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
