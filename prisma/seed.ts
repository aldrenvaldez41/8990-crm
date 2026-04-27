import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import { PrismaClient } from '../lib/generated/prisma/client'

const adapter = new PrismaBetterSqlite3({ url: 'file:./data/crm.db' })
const prisma = new PrismaClient({ adapter })

async function main() {
  const lead1 = await prisma.lead.create({
    data: {
      fullName: 'Maria Santos',
      mobile: '09171234567',
      fbProfile: 'facebook.com/mariasantos',
      source: 'Meta Ads',
      campaign: 'April Promo',
      project: 'Edsa Mandaluyong - Urban Deca Tower',
      workArea: 'Mandaluyong',
      rentingNow: true,
      budgetMonthly: 18000,
      buyingTimeline: '30 Days',
      leadScore: 80,
      status: 'Viewing Set',
      nextFollowUpDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      preferredContact: 'Messenger',
      notes: 'Very interested, preferred Tower A',
      assignedTo: 'Aldren',
      outcome: 'Pending',
    },
  })

  const lead2 = await prisma.lead.create({
    data: {
      fullName: 'Jose Reyes',
      mobile: '09281234567',
      source: 'Referral',
      project: 'Cavite & Muntinlupa - Urban Deca Homes',
      workArea: 'Muntinlupa',
      rentingNow: false,
      budgetMonthly: 12000,
      buyingTimeline: '60 Days',
      leadScore: 20,
      status: 'Contacted',
      nextFollowUpDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      preferredContact: 'Call',
      notes: 'Still comparing options',
      assignedTo: 'Cherry',
      outcome: 'Pending',
    },
  })

  const lead3 = await prisma.lead.create({
    data: {
      fullName: 'Ana Cruz',
      mobile: '09091234567',
      source: 'TikTok',
      project: 'Marilao Bulacan - Urban Deca Homes',
      workArea: 'Bulacan',
      rentingNow: true,
      budgetMonthly: 16000,
      buyingTimeline: '90 Days',
      leadScore: 15,
      status: 'New',
      preferredContact: 'SMS',
      assignedTo: 'Aldren',
      outcome: 'Pending',
    },
  })

  await prisma.activity.createMany({
    data: [
      {
        leadId: lead1.id,
        agent: 'Aldren',
        activityType: 'Call',
        summary: 'Confirmed viewing schedule for Saturday',
        nextStep: 'Send location pin',
      },
      {
        leadId: lead1.id,
        agent: 'Aldren',
        activityType: 'Message',
        summary: 'Sent project brochure via Messenger',
        nextStep: 'Follow up after viewing',
      },
    ],
  })

  await prisma.commission.create({
    data: {
      leadId: lead1.id,
      leadName: 'Maria Santos',
      project: 'Edsa Mandaluyong - Urban Deca Tower',
      unitPrice: 2500000,
      commissionPct: 5,
      expectedCommission: 125000,
      status: 'Expected',
      agent: 'Aldren',
    },
  })

  console.log('Seed complete: 3 leads, 2 activities, 1 commission')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
