import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { calculateLeadScore } from '@/lib/leadScore'

export const dynamic = 'force-dynamic'
import { readConfig } from '@/lib/config'
import { leadCreateSchema } from '@/lib/schemas'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const status     = searchParams.get('status')
  const project    = searchParams.get('project')
  const assignedTo = searchParams.get('assignedTo')
  const source     = searchParams.get('source')
  const tab        = searchParams.get('tab') // 'all' | 'dueToday' | 'hot'

  const where: Record<string, unknown> = {}
  if (status)     where.status     = status
  if (project)    where.project    = project
  if (assignedTo) where.assignedTo = assignedTo
  if (source)     where.source     = source

  if (tab === 'dueToday') {
    const today    = new Date(); today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1)
    where.nextFollowUpDate = { gte: today, lt: tomorrow }
  }
  if (tab === 'hot') {
    where.leadScore = { gte: 70 }
  }

  const leads = await prisma.lead.findMany({
    where,
    include: { _count: { select: { activities: true } } },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(leads)
}

export async function POST(request: NextRequest) {
  const body   = await request.json()
  const parsed = leadCreateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const config = await readConfig()
  const score  = calculateLeadScore({
    buyingTimeline: parsed.data.buyingTimeline,
    budgetMonthly:  parsed.data.budgetMonthly ?? null,
    status:         parsed.data.status ?? 'New',
    activityCount:  0,
    budgetThreshold: config.budgetThreshold,
  })

  const lead = await prisma.lead.create({
    data: { ...parsed.data, leadScore: score },
  })
  return NextResponse.json(lead, { status: 201 })
}
