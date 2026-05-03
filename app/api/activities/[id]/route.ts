import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { activityUpdateSchema } from '@/lib/schemas'

export const dynamic = 'force-dynamic'

type Params = { params: { id: string } }

export async function PUT(request: NextRequest, { params }: Params) {
  const id     = parseInt(params.id)
  const body   = await request.json()
  const parsed = activityUpdateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }
  const activity = await prisma.activity.update({ where: { id }, data: parsed.data })
  return NextResponse.json(activity)
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const id = parseInt(params.id)
  await prisma.activity.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
