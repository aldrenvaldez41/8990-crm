import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { calculateLeadScore } from '@/lib/leadScore'

export const dynamic = 'force-dynamic'
import { readConfig } from '@/lib/config'
import { leadUpdateSchema } from '@/lib/schemas'

type Params = { params: { id: string } }

export async function GET(_req: NextRequest, { params }: Params) {
  const id   = parseInt(params.id)
  const lead = await prisma.lead.findUnique({
    where: { id },
    include: { activities: { orderBy: { date: 'desc' } }, commissions: true },
  })
  if (!lead) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(lead)
}

export async function PUT(request: NextRequest, { params }: Params) {
  const id     = parseInt(params.id)
  const body   = await request.json()
  const parsed = leadUpdateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const config        = await readConfig()
  const activityCount = await prisma.activity.count({ where: { leadId: id } })
  const existing      = await prisma.lead.findUnique({ where: { id } })
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const merged = { ...existing, ...parsed.data }
  const score  = calculateLeadScore({
    buyingTimeline:  merged.buyingTimeline,
    budgetMonthly:   merged.budgetMonthly ?? null,
    status:          merged.status,
    activityCount,
    budgetThreshold: config.budgetThreshold,
  })

  const lead = await prisma.lead.update({
    where: { id },
    data:  { ...parsed.data, leadScore: score },
  })
  return NextResponse.json(lead)
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const id = parseInt(params.id)
  await prisma.lead.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
