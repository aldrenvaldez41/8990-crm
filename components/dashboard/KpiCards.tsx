interface KpiCardsProps {
  totalLeads: number
  dueToday: number
  hotLeads: number
  reservations: number
  lost: number
}

export function KpiCards({ totalLeads, dueToday, hotLeads, reservations, lost }: KpiCardsProps) {
  const cards = [
    { label: 'Total Leads',   value: totalLeads,   color: 'text-slate-800'  },
    { label: 'Due Today',     value: dueToday,     color: 'text-orange-600' },
    { label: 'Hot Leads',     value: hotLeads,     color: 'text-red-600'    },
    { label: 'Reservations',  value: reservations, color: 'text-green-600'  },
    { label: 'Lost',          value: lost,         color: 'text-gray-500'   },
  ]
  return (
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 md:gap-4">
      {cards.map(c => (
        <div key={c.label} className="bg-white rounded-lg border p-4">
          <p className="text-xs text-gray-500 mb-1">{c.label}</p>
          <p className={`text-3xl font-bold ${c.color}`}>{c.value}</p>
        </div>
      ))}
    </div>
  )
}
