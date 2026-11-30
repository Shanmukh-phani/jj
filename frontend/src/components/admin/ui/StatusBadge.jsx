import { cx } from '../../../utils/cx.js'
import { titleCase } from '../../../utils/format.js'

const tones = {
  published: 'bg-emerald-50 text-emerald-900 border-emerald-200',
  draft: 'bg-sand text-walnut border-line',
  featured: 'bg-brass/10 text-walnut-deep border-brass/30',
  new: 'bg-sky-50 text-sky-950 border-sky-200',
  contacted: 'bg-amber-50 text-amber-950 border-amber-200',
  'in-progress': 'bg-violet-50 text-violet-950 border-violet-200',
  completed: 'bg-emerald-50 text-emerald-900 border-emerald-200',
  closed: 'bg-stone-100 text-stone-700 border-stone-200',
  default: 'bg-ivory text-muted border-line',
}

export default function StatusBadge({ value, label }) {
  const key = String(value || '').toLowerCase()
  const tone = tones[key] || tones.default
  return (
    <span
      className={cx(
        'inline-flex items-center border px-2 py-0.5 text-[0.65rem] uppercase tracking-[0.14em]',
        tone,
      )}
    >
      {label || titleCase(value)}
    </span>
  )
}
