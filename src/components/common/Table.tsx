type Column<T> = {
  key: keyof T
  header: string
  render?: (value: unknown, row: T) => React.ReactNode
}

type TableProps<T> = {
  data: T[]
  columns: Column<T>[]
}

export function Table<T extends Record<string, unknown>>({ data, columns }: TableProps<T>) {
  // Render cell value using an optional custom renderer
  const renderCell = (col: Column<T>, row: T) => (col.render ? col.render(row[col.key], row) : String(row[col.key] ?? ''))

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <table className="min-w-full divide-y divide-border">
        <thead className="bg-card">
          <tr>
            {columns.map(col => (
              <th key={String(col.key)} className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border bg-card">
          {data.map((row, idx) => (
            <tr key={idx} className="hover:bg-black/5 dark:hover:bg-white/5">
              {columns.map(col => (
                <td key={String(col.key)} className="whitespace-nowrap px-4 py-2 text-sm text-foreground">
                  {renderCell(col, row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
