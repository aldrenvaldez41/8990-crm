import { z } from 'zod'

export const leadCreateSchema = z.object({
  fullName: z.string().min(1),
  mobile: z.string().min(1),
  fbProfile: z.string().optional(),
  source: z.string().min(1),
  campaign: z.string().optional(),
  project: z.string().min(1),
  workArea: z.string().optional(),
  rentingNow: z.boolean().default(false),
  budgetRange: z.string().optional(),
  budgetMonthly: z.number().int().positive().optional().nullable(),
  buyingTimeline: z.string().min(1),
  status: z.string().default('New'),
  lastContactDate: z.string().datetime().optional().nullable(),
  nextFollowUpDate: z.string().datetime().optional().nullable(),
  preferredContact: z.string().optional(),
  notes: z.string().optional(),
  assignedTo: z.string().min(1),
  outcome: z.string().optional(),
})

export const leadUpdateSchema = leadCreateSchema.partial()

export const activityCreateSchema = z.object({
  leadId: z.number().int().positive(),
  agent: z.string().min(1),
  activityType: z.string().min(1),
  summary: z.string().optional(),
  nextStep: z.string().optional(),
  date: z.string().datetime().optional(),
})

export const activityUpdateSchema = activityCreateSchema.partial()

export const commissionCreateSchema = z.object({
  leadId: z.number().int().positive().optional().nullable(),
  leadName: z.string().min(1),
  project: z.string().min(1),
  unitPrice: z.number().positive(),
  commissionPct: z.number().positive(),
  expectedCommission: z.number().positive(),
  status: z.string().default('Expected'),
  dateReceived: z.string().datetime().optional().nullable(),
  agent: z.string().min(1),
  notes: z.string().optional(),
})

export const commissionUpdateSchema = commissionCreateSchema.partial()
