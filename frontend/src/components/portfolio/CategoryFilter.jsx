import { cx } from '../../utils/cx.js'

const CHIP_TONES = [
  { idle: 'chip-pink', active: 'chip-pink-active' },
  { idle: 'chip-blue', active: 'chip-blue-active' },
  { idle: 'chip-green', active: 'chip-green-active' },
  { idle: 'chip-yellow', active: 'chip-yellow-active' },
  { idle: 'chip-violet', active: 'chip-violet-active' },
  { idle: 'chip-coral', active: 'chip-coral-active' },
]

export default function CategoryFilter({ categories = [], active, onChange }) {
  return (
    <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:overflow-visible sm:px-0">
      <div
        className="chip-rail flex w-max min-w-full gap-2 border-y px-1 py-4 sm:flex-wrap sm:justify-start"
        role="tablist"
        aria-label="Project categories"
      >
        {categories.map((category, index) => {
          const value = category.slug || category.value || category
          const label = category.label || category.name || category
          const tone = CHIP_TONES[index % CHIP_TONES.length]
          const isActive = active === value

          return (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange?.(value)}
              className={cx(
                'chip shrink-0 rounded-full px-4 py-2.5 text-[0.68rem] font-medium uppercase tracking-[0.18em] sm:text-[0.7rem]',
                isActive ? tone.active : tone.idle,
              )}
            >
              {label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
