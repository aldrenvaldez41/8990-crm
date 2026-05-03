import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { calculateLeadScore } from '@/lib/leadScore'
import { readConfig } from '@/lib/config'
import { z } from 'zod'

export const dynamic = 'force-dynamic'

const intakeSchema = z.object({
  fullName: z.string().min(1, 'Full name is required'),
  mobile: z.string().min(1, 'Mobile number is required'),
  fbProfile: z.string().optional(),
  project: z.string().min(1, 'Project is required'),
  workArea: z.string().optional(),
  rentingNow: z.boolean().default(false),
  budgetRange: z.string().optional(),
  budgetMonthly: z.number().int().positive().optional().nullable(),
  buyingTimeline: z.string().min(1, 'Buying timeline is required'),
  notes: z.string().optional(),
  source: z.string().default('Online Form'),
  assignedTo: z.string().optional(),
  campaign: z.string().optional(),
})

export async function POST(request: NextRequest) {
  const body = await request.json()
  const parsed = intakeSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const config = await readConfig()

  // Duplicate check by mobile
  const existing = await prisma.lead.findFirst({
    where: { mobile: parsed.data.mobile },
  })
  if (existing) {
    return NextResponse.json({ success: false, duplicate: true, id: existing.id }, { status: 409 })
  }

  const assignedTo = parsed.data.assignedTo || config.agents[0]

  const score = calculateLeadScore({
    buyingTimeline: parsed.data.buyingTimeline,
    budgetMonthly: parsed.data.budgetMonthly ?? null,
    status: 'New',
    activityCount: 0,
    budgetThreshold: config.budgetThreshold,
  })

  const lead = await prisma.lead.create({
    data: {
      ...parsed.data,
      assignedTo,
      status: 'New',
      leadScore: score,
    },
  })

  return NextResponse.json({ success: true, id: lead.id }, { status: 201 })
}
