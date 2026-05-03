import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  const today    = new Date(); today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1)

  const [
    totalLeads,
    dueToday,
    hotLeads,
    reservations,
    lost,
    funnelGroups,
    agentLeads,
    agentReservations,
    weeklyRaw,
  ] = await Promise.all([
    prisma.lead.count(),
    prisma.lead.count({ where: { nextFollowUpDate: { gte: today, lt: tomorrow } } }),
    prisma.lead.count({ where: { leadScore: { gte: 70 } } }),
    prisma.lead.count({ where: { status: 'Reserved' } }),
    prisma.lead.count({ where: { status: 'Lost' } }),
    prisma.lead.groupBy({ by: ['status'], _count: { id: true } }),
    prisma.lead.groupBy({ by: ['assignedTo'], _count: { id: true } }),
    prisma.lead.groupBy({
      by: ['assignedTo'],
      where: { status: 'Reserved' },
      _count: { id: true },
    }),
    // new leads per day for last 7 days — fetch raw leads and group in JS
    prisma.lead.findMany({
      where: { createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } },
      select: { createdAt: true },
    }),
  ])

  const FUNNEL_STATUSES = ['New', 'Contacted', 'Warm', 'Viewing Set', 'Viewing Done', 'Reserved']
  const funnel = FUNNEL_STATUSES.map(s => ({
    status: s,
    count: funnelGroups.find(g => g.status === s)?._count.id ?? 0,
  }))

  // Build weekly sparkline: count per day label "Mon", "Tue" etc.
  const weekly: Record<string, number> = {}
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today); d.setDate(d.getDate() - i)
    weekly[d.toLocaleDateString('en-US', { weekday: 'short' })] = 0
  }
  weeklyRaw.forEach(l => {
    const label = new Date(l.createdAt).toLocaleDateString('en-US', { weekday: 'short' })
    if (label in weekly) weekly[label]++
  })
  const weeklyData = Object.entries(weekly).map(([day, count]) => ({ day, count }))

  // Per-agent stats
  const agents = ['Aldren', 'Cherry']
  const agentStats = agents.map(agent => {
    const leads      = agentLeads.find(g => g.assignedTo === agent)?._count.id ?? 0
    const resCount   = agentReservations.find(g => g.assignedTo === agent)?._count.id ?? 0
    const conversion = leads > 0 ? Math.round((resCount / leads) * 100) : 0
    return { agent, leads, reservations: resCount, conversion }
  })

  return NextResponse.json({
    kpi: { totalLeads, dueToday, hotLeads, reservations, lost },
    funnel,
    agentStats,
    weeklyData,
  })
}
