import AdminEmptyState from './AdminEmptyState.jsx'
import { cx } from '../../../utils/cx.js'

export default function DataTable({
  columns = [],
  rows = [],
  rowKey = (row) => row.id || row._id,
  emptyTitle = 'No records found',
  emptyMessage = 'Try adjusting filters or add a new item.',
  emptyAction = null,
  className,
}) {
  if (!rows.length) {
    return <AdminEmptyState title={emptyTitle} message={emptyMessage} action={emptyAction} />
  }

  return (
    <div className={cx('overflow-hidden border border-line bg-white', className)}>
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-line bg-ivory/70">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={cx(
                    'px-4 py-3 text-[0.65rem] font-medium uppercase tracking-[0.16em] text-muted',
                    column.className,
                  )}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => (
              <tr key={rowKey(row)} className="transition hover:bg-ivory/50">
                {columns.map((column) => (
                  <td key={column.key} className={cx('px-4 py-3.5 align-middle text-charcoal', column.cellClassName)}>
                    {column.render ? column.render(row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
