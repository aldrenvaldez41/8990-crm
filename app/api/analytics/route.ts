import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const range = searchParams.get('range') ?? 'all' // 'thisMonth' | 'lastMonth' | 'all'

  let dateFilter: { gte?: Date; lt?: Date } | undefined

  if (range === 'thisMonth') {
    const start = new Date(); start.setDate(1); start.setHours(0, 0, 0, 0)
    dateFilter = { gte: start }
  } else if (range === 'lastMonth') {
    const start = new Date(); start.setDate(1); start.setHours(0, 0, 0, 0); start.setMonth(start.getMonth() - 1)
    const end   = new Date(); end.setDate(1); end.setHours(0, 0, 0, 0)
    dateFilter = { gte: start, lt: end }
  }

  const where = dateFilter ? { createdAt: dateFilter } : {}
  const leads = await prisma.lead.findMany({ where, select: {
    source: true, project: true, status: true,
  }})

  function buildBreakdown(key: 'source' | 'project') {
    const groups: Record<string, { total: number; contacted: number; viewingDone: number; reservations: number }> = {}
    for (const l of leads) {
      const k = l[key]
      if (!groups[k]) groups[k] = { total: 0, contacted: 0, viewingDone: 0, reservations: 0 }
      groups[k].total++
      if (['Contacted','Warm','Viewing Set','Viewing Done','Reserved'].includes(l.status)) groups[k].contacted++
      if (l.status === 'Viewing Done') groups[k].viewingDone++
      if (l.status === 'Reserved')     groups[k].reservations++
    }
    return Object.entries(groups).map(([name, g]) => ({
      name,
      total:        g.total,
      contacted:    g.contacted,
      viewingDone:  g.viewingDone,
      reservations: g.reservations,
      conversion:   g.total > 0 ? Math.round((g.reservations / g.total) * 100) : 0,
    }))
  }

  return NextResponse.json({
    bySource:  buildBreakdown('source'),
    byProject: buildBreakdown('project'),
  })
}
