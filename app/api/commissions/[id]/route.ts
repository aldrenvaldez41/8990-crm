import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { commissionUpdateSchema } from '@/lib/schemas'

export const dynamic = 'force-dynamic'

type Params = { params: { id: string } }

export async function PUT(request: NextRequest, { params }: Params) {
  const id     = parseInt(params.id)
  const body   = await request.json()
  const parsed = commissionUpdateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }
  const commission = await prisma.commission.update({ where: { id }, data: parsed.data })
  return NextResponse.json(commission)
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const id = parseInt(params.id)
  await prisma.commission.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
