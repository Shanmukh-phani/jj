import { formatNumber } from '../../../utils/format.js'
import { cx } from '../../../utils/cx.js'

export default function StatCard({ label, value, hint, icon: Icon, className }) {
  return (
    <div className={cx('border border-line bg-white p-5', className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[0.68rem] uppercase tracking-[0.18em] text-muted">{label}</p>
        {Icon ? (
          <span className="flex size-8 items-center justify-center border border-line bg-ivory text-brass">
            <Icon className="size-4" aria-hidden />
          </span>
        ) : null}
      </div>
      <p className="mt-4 font-serif text-4xl tracking-tight text-charcoal">{formatNumber(value)}</p>
      {hint ? <p className="mt-2 text-xs text-muted">{hint}</p> : null}
    </div>
  )
}
