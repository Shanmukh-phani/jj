import { SecondaryButton } from './Toolbar.jsx'

export default function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.totalPages <= 1) return null

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border border-t-0 border-line bg-white px-4 py-3 text-sm text-muted">
      <p>
        Page {pagination.page} of {pagination.totalPages} · {pagination.total} total
      </p>
      <div className="flex gap-2">
        <SecondaryButton
          disabled={!pagination.hasPrevPage}
          onClick={() => onPageChange?.(pagination.page - 1)}
          className="min-h-9 px-3"
        >
          Previous
        </SecondaryButton>
        <SecondaryButton
          disabled={!pagination.hasNextPage}
          onClick={() => onPageChange?.(pagination.page + 1)}
          className="min-h-9 px-3"
        >
          Next
        </SecondaryButton>
      </div>
    </div>
  )
}
