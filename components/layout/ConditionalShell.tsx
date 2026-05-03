'use client'

import { usePathname } from 'next/navigation'
import { AppShell } from './AppShell'

export function ConditionalShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  if (pathname.startsWith('/intake')) return <>{children}</>
  return <AppShell>{children}</AppShell>
}
