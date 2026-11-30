import { formatNumber } from '../../../utils/format.js'

export default function BarChart({ items = [], maxBars = 6 }) {
  const data = items.slice(0, maxBars)
  const max = Math.max(...data.map((item) => Number(item.value) || 0), 1)

  if (!data.length) {
    return <p className="py-8 text-sm text-muted">No chart data yet.</p>
  }

  return (
    <div className="space-y-4">
      {data.map((item) => {
        const value = Number(item.value) || 0
        const width = `${Math.max(6, (value / max) * 100)}%`
        return (
          <div key={item.label}>
            <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
              <span className="truncate text-charcoal">{item.label}</span>
              <span className="text-muted">{formatNumber(value)}</span>
            </div>
            <div className="h-2.5 bg-sand">
              <div className="h-full bg-brass transition-all duration-500" style={{ width }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}
