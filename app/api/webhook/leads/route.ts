import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { calculateLeadScore } from '@/lib/leadScore'
import { readConfig } from '@/lib/config'
import { z } from 'zod'

export const dynamic = 'force-dynamic'

// Permissive schema — accepts string numbers/booleans so n8n mappings are forgiving
const webhookLeadSchema = z.object({
  fullName: z.string().min(1, 'fullName is required'),
  mobile: z.string().min(1, 'mobile is required'),
  fbProfile: z.string().optional(),
  project: z.string().min(1, 'project is required'),
  workArea: z.string().optional(),
  // n8n may send booleans as "true"/"false" strings
  rentingNow: z
    .union([z.boolean(), z.string()])
    .transform((v) => v === true || v === 'true' || v === 'yes')
    .default(false),
  budgetRange: z.string().optional(),
  // n8n may send numbers as strings
  budgetMonthly: z.coerce.number().int().positive().optional().nullable(),
  buyingTimeline: z.string().default('Exploring'),
  notes: z.string().optional(),
  source: z.string().default('Webhook'),
  assignedTo: z.string().optional(),
  campaign: z.string().optional(),
  status: z.string().default('New'),
  preferredContact: z.string().optional(),
})

export async function POST(request: NextRequest) {
  const secret = process.env.WEBHOOK_SECRET
  const provided = request.headers.get('x-webhook-secret')

  if (!secret || provided !== secret) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const parsed = webhookLeadSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const config = await readConfig()

  // Duplicate check by mobile — return 409 so n8n can branch on it
  const existing = await prisma.lead.findFirst({
    where: { mobile: parsed.data.mobile },
    select: { id: true, fullName: true },
  })
  if (existing) {
    return NextResponse.json(
      { success: false, duplicate: true, id: existing.id, message: `Lead already exists: ${existing.fullName}` },
      { status: 409 }
    )
  }

  const assignedTo = parsed.data.assignedTo || config.agents[0]

  const score = calculateLeadScore({
    buyingTimeline: parsed.data.buyingTimeline,
    budgetMonthly: parsed.data.budgetMonthly ?? null,
    status: parsed.data.status,
    activityCount: 0,
    budgetThreshold: config.budgetThreshold,
  })

  const lead = await prisma.lead.create({
    data: {
      fullName: parsed.data.fullName,
      mobile: parsed.data.mobile,
      fbProfile: parsed.data.fbProfile,
      project: parsed.data.project,
      workArea: parsed.data.workArea,
      rentingNow: parsed.data.rentingNow as boolean,
      budgetRange: parsed.data.budgetRange,
      budgetMonthly: parsed.data.budgetMonthly,
      buyingTimeline: parsed.data.buyingTimeline,
      notes: parsed.data.notes,
      source: parsed.data.source,
      assignedTo,
      campaign: parsed.data.campaign,
      status: parsed.data.status,
      preferredContact: parsed.data.preferredContact,
      leadScore: score,
    },
  })

  return NextResponse.json({ success: true, id: lead.id }, { status: 201 })
}
