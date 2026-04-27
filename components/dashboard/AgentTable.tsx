interface AgentStat {
  agent: string
  leads: number
  reservations: number
  conversion: number
}

export function AgentTable({ stats }: { stats: AgentStat[] }) {
  return (
    <div className="bg-white rounded-lg border p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">Agent Performance</h3>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-gray-500 border-b">
            <th className="pb-2">Agent</th>
            <th className="pb-2 text-right">Leads</th>
            <th className="pb-2 text-right">Reservations</th>
            <th className="pb-2 text-right">Conversion</th>
          </tr>
        </thead>
        <tbody>
          {stats.map(s => (
            <tr key={s.agent} className="border-b last:border-0">
              <td className="py-2 font-medium">{s.agent}</td>
              <td className="py-2 text-right">{s.leads}</td>
              <td className="py-2 text-right">{s.reservations}</td>
              <td className="py-2 text-right">{s.conversion}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
