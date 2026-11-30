import { cx } from '../../../utils/cx.js'

export function Skeleton({ className }) {
  return <div className={cx('animate-pulse bg-sand/80', className)} />
}

export function StatCardSkeleton() {
  return (
    <div className="border border-line bg-white p-5">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="mt-4 h-8 w-16" />
      <Skeleton className="mt-3 h-3 w-32" />
    </div>
  )
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="border border-line bg-white">
      <div className="border-b border-line px-4 py-3">
        <Skeleton className="h-4 w-40" />
      </div>
      <div className="divide-y divide-line">
        {Array.from({ length: rows }).map((_, index) => (
          <div key={index} className="flex items-center gap-4 px-4 py-4">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="hidden h-4 w-1/5 sm:block" />
            <Skeleton className="ml-auto h-4 w-16" />
          </div>
        ))}
      </div>
    </div>
  )
}
