import * as React from 'react'
import { flexRender, getCoreRowModel, getSortedRowModel, getFilteredRowModel, getPaginationRowModel, useReactTable } from '@tanstack/react-table'
import type { ColumnDef, SortingState } from '@tanstack/react-table'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ChevronLeft, ChevronRight } from 'lucide-react'

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableEmpty } from '@/components/ui/table'

/**
 * DataTable
 *
 * Lightweight, reusable data table wired to TanStack Table and our shadcn/Radix
 * table primitives. Designed to be generic and pluggable:
 * - Provide `columns` (ColumnDef<TData>[]) and `data` (TData[])
 * - Optional `getRowId` to stabilize row keys across updates
 * - Optional `pageSize` to enable client-side pagination
 *
 * Keep this component focused on rendering, while callers own fetching,
 * filtering controls, and domain-specific actions via column definitions.
 */
export interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  getRowId?: (originalRow: TData, index: number, parent?: unknown) => string
  pageSize?: number
  className?: string
  emptyMessage?: React.ReactNode
  onRowClick?: (row: TData) => void
  rowClassName?: (row: TData) => string | undefined
}

export function DataTable<TData, TValue = unknown>({ columns, data, getRowId, pageSize = 0, className, emptyMessage, onRowClick, rowClassName }: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = React.useState<SortingState>([])

  const table = useReactTable({
    data,
    columns,
    getRowId,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: pageSize > 0 ? getPaginationRowModel() : undefined,
    initialState: pageSize > 0 ? { pagination: { pageSize } } : undefined
  })

  const headerGroups = table.getHeaderGroups()
  const rowModel = table.getRowModel()
  const visibleRows = rowModel.rows
  const pageCount = table.getPageCount()
  const pagination = table.getState().pagination

  return (
    <div className={className}>
      <Table>
        <TableHeader>
          {headerGroups.map(headerGroup => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map(header => {
                if (header.isPlaceholder) {
                  return <TableHead key={header.id} />
                }
                const sortDir = header.column.getIsSorted()
                return (
                  <TableHead key={header.id} onClick={header.column.getToggleSortingHandler()} className={header.column.getCanSort() ? 'cursor-pointer select-none' : undefined} aria-sort={sortDir ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}>
                    {flexRender(header.column.columnDef.header, header.getContext())}
                    {sortDir ? <span className="ml-1 inline-block text-muted-foreground">{sortDir === 'asc' ? '▲' : '▼'}</span> : null}
                  </TableHead>
                )
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {visibleRows.length ? (
            visibleRows.map(row => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() ? 'selected' : undefined}
                className={onRowClick ? `cursor-pointer ${rowClassName ? rowClassName(row.original) ?? '' : ''}` : rowClassName ? rowClassName(row.original) ?? '' : undefined}
                onClick={onRowClick ? () => onRowClick(row.original) : undefined}
              >
                {row.getVisibleCells().map(cell => (
                  <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={headerGroups[0]?.headers.length ?? 1}>
                <TableEmpty>{emptyMessage}</TableEmpty>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      {/* Pagination controls */}
      {pageSize > 0 && (
        <div className="flex items-center justify-between gap-2 py-2">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Rows per page</span>
            <Select value={String(pagination.pageSize)} onValueChange={v => table.setPageSize(Number(v))}>
              <SelectTrigger className="h-8 w-16">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[5, 10, 20, 50].map(n => (
                  <SelectItem key={n} value={String(n)}>
                    {n}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-muted-foreground">
              Page {pagination.pageIndex + 1} of {pageCount || 1}
            </span>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="icon" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()} aria-label="Previous page">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()} aria-label="Next page">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DataTable
