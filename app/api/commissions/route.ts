import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { commissionCreateSchema } from '@/lib/schemas'

export const dynamic = 'force-dynamic'

export async function GET() {
  const commissions = await prisma.commission.findMany({
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(commissions)
}

export async function POST(request: NextRequest) {
  const body   = await request.json()
  const parsed = commissionCreateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }
  const commission = await prisma.commission.create({ data: parsed.data })
  return NextResponse.json(commission, { status: 201 })
}
