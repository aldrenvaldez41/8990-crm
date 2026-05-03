import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { calculateLeadScore } from '@/lib/leadScore'

export const dynamic = 'force-dynamic'
import { readConfig } from '@/lib/config'
import { activityCreateSchema } from '@/lib/schemas'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const agent        = searchParams.get('agent')
  const activityType = searchParams.get('activityType')
  const leadId       = searchParams.get('leadId')
  const dateFrom     = searchParams.get('dateFrom')
  const dateTo       = searchParams.get('dateTo')

  const where: Record<string, unknown> = {}
  if (agent)        where.agent        = agent
  if (activityType) where.activityType = activityType
  if (leadId)       where.leadId       = parseInt(leadId)
  if (dateFrom || dateTo) {
    where.date = {}
    if (dateFrom) (where.date as Record<string, unknown>).gte = new Date(dateFrom)
    if (dateTo)   (where.date as Record<string, unknown>).lte = new Date(dateTo)
  }

  const activities = await prisma.activity.findMany({
    where,
    include: { lead: { select: { fullName: true } } },
    orderBy: { date: 'desc' },
  })
  return NextResponse.json(activities)
}

export async function POST(request: NextRequest) {
  const body   = await request.json()
  const parsed = activityCreateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const activity = await prisma.activity.create({ data: parsed.data })

  // Recalculate lead score now that activity count may have changed
  const config        = await readConfig()
  const activityCount = await prisma.activity.count({ where: { leadId: parsed.data.leadId } })
  const lead          = await prisma.lead.findUnique({ where: { id: parsed.data.leadId } })
  if (lead) {
    const score = calculateLeadScore({
      buyingTimeline:  lead.buyingTimeline,
      budgetMonthly:   lead.budgetMonthly ?? null,
      status:          lead.status,
      activityCount,
      budgetThreshold: config.budgetThreshold,
    })
    await prisma.lead.update({ where: { id: lead.id }, data: { leadScore: score } })
  }

  return NextResponse.json(activity, { status: 201 })
}
