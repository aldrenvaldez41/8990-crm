import { NextRequest, NextResponse } from 'next/server'
import { readConfig, writeConfig } from '@/lib/config'

export const dynamic = 'force-dynamic'

export async function GET() {
  const config = await readConfig()
  return NextResponse.json(config)
}

export async function PUT(request: NextRequest) {
  const body = await request.json()
  await writeConfig(body)
  return NextResponse.json({ ok: true })
}
