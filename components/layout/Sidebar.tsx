'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const NAV = [
  { href: '/',             label: 'Dashboard'    },
  { href: '/leads',        label: 'Leads'        },
  { href: '/activity',     label: 'Activity'     },
  { href: '/commissions',  label: 'Commissions'  },
  { href: '/analytics',    label: 'Analytics'    },
  { href: '/reports',      label: 'Reports'      },
  { href: '/settings',     label: 'Settings'     },
]

export function Sidebar() {
  const pathname = usePathname()
  return (
    <aside className="w-56 shrink-0 border-r bg-white h-screen sticky top-0 flex flex-col">
      <div className="px-6 py-5 border-b">
        <p className="font-bold text-sm text-gray-900 leading-tight">DECA 8990</p>
        <p className="text-xs text-gray-500">CRM</p>
      </div>
      <nav className="flex-1 py-4 px-3 space-y-1">
        {NAV.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              'block rounded-md px-3 py-2 text-sm font-medium transition-colors',
              pathname === href
                ? 'bg-slate-900 text-white'
                : 'text-gray-700 hover:bg-gray-100'
            )}
          >
            {label}
          </Link>
        ))}
      </nav>
    </aside>
  )
}
