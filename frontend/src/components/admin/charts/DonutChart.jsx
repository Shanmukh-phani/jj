import { formatNumber } from '../../../utils/format.js'

const DEFAULT_COLORS = ['#9a7b4f', '#5c4033', '#c4b09a', '#1a1814']

export default function DonutChart({ segments = [], size = 168, thickness = 22 }) {
  const total = segments.reduce((sum, item) => sum + (Number(item.value) || 0), 0) || 1
  const radius = (size - thickness) / 2
  const circumference = 2 * Math.PI * radius
  let offset = 0

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#efe7db"
            strokeWidth={thickness}
          />
          {segments.map((segment, index) => {
            const value = Number(segment.value) || 0
            const length = (value / total) * circumference
            const dashOffset = -offset
            offset += length
            return (
              <circle
                key={segment.label}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={segment.color || DEFAULT_COLORS[index % DEFAULT_COLORS.length]}
                strokeWidth={thickness}
                strokeDasharray={`${length} ${circumference - length}`}
                strokeDashoffset={dashOffset}
                strokeLinecap="butt"
              />
            )
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <p className="font-serif text-3xl text-charcoal">{formatNumber(segments.reduce((s, i) => s + (Number(i.value) || 0), 0))}</p>
          <p className="text-[0.65rem] uppercase tracking-[0.16em] text-muted">Total</p>
        </div>
      </div>

      <ul className="space-y-2.5">
        {segments.map((segment, index) => (
          <li key={segment.label} className="flex items-center gap-3 text-sm text-charcoal">
            <span
              className="size-2.5 shrink-0"
              style={{ background: segment.color || DEFAULT_COLORS[index % DEFAULT_COLORS.length] }}
            />
            <span className="min-w-24 text-muted">{segment.label}</span>
            <span className="font-medium">{formatNumber(segment.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
