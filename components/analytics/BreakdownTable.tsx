interface Row {
  name: string
  total: number
  contacted: number
  viewingDone: number
  reservations: number
  conversion: number
}

export function BreakdownTable({ title, rows }: { title: string; rows: Row[] }) {
  return (
    <div className="bg-white rounded-lg border p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">{title}</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm min-w-[480px]">
          <thead className="border-b">
            <tr className="text-left text-gray-500">
              <th className="pb-2">Name</th>
              <th className="pb-2 text-right">Total</th>
              <th className="pb-2 text-right">Contacted</th>
              <th className="pb-2 text-right">Viewing Done</th>
              <th className="pb-2 text-right">Reservations</th>
              <th className="pb-2 text-right">Conversion %</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.name} className="border-b last:border-0">
                <td className="py-2 font-medium">{r.name}</td>
                <td className="py-2 text-right">{r.total}</td>
                <td className="py-2 text-right">{r.contacted}</td>
                <td className="py-2 text-right">{r.viewingDone}</td>
                <td className="py-2 text-right">{r.reservations}</td>
                <td className="py-2 text-right font-mono">{r.conversion}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
