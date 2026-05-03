'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useCurrentUser } from '@/lib/current-user-context'

const NAV = [
  { href: '/dashboard',    label: 'Dashboard'    },
  { href: '/leads',        label: 'Leads'        },
  { href: '/activity',     label: 'Activity'     },
  { href: '/commissions',  label: 'Commissions'  },
  { href: '/analytics',    label: 'Analytics'    },
  { href: '/reports',      label: 'Reports'      },
  { href: '/settings',     label: 'Settings'     },
]

interface SidebarProps {
  isOpen?: boolean
  onClose?: () => void
}

export function Sidebar({ isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname()
  const { currentUser, setCurrentUser, isAdmin, agents } = useCurrentUser()

  return (
    <aside
      className={cn(
        'w-56 shrink-0 border-r bg-white flex flex-col',
        // Mobile: fixed overlay that slides in/out
        'fixed inset-y-0 left-0 z-30 h-full transition-transform duration-200 ease-in-out',
        isOpen ? 'translate-x-0' : '-translate-x-full',
        // Desktop: static sidebar, always visible
        'md:relative md:translate-x-0 md:h-screen md:sticky md:top-0 md:z-auto'
      )}
    >
      <div className="px-6 py-5 border-b flex items-center justify-between">
        <div>
          <p className="font-bold text-sm text-gray-900 leading-tight">DECA 8990</p>
          <p className="text-xs text-gray-500">CRM</p>
        </div>
        <button
          onClick={onClose}
          className="md:hidden p-1 rounded hover:bg-gray-100"
          aria-label="Close menu"
        >
          <X className="h-4 w-4 text-gray-500" />
        </button>
      </div>

      <nav className="flex-1 py-4 px-3 space-y-1">
        {NAV.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            onClick={onClose}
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

      <div className="px-3 py-4 border-t">
        <p className="text-xs text-gray-400 mb-1 px-1">Logged in as</p>
        <select
          value={currentUser}
          onChange={e => setCurrentUser(e.target.value)}
          className="w-full border rounded-md px-2 py-1.5 text-sm bg-white"
        >
          <option value="">— Select user —</option>
          {agents.map(a => (
            <option key={a} value={a}>{a}</option>
          ))}
        </select>
        {isAdmin && (
          <p className="text-xs text-amber-600 font-medium mt-1.5 px-1">Admin</p>
        )}
      </div>
    </aside>
  )
}
