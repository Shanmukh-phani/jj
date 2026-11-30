import { cx } from '../../utils/cx.js'

function SwatchButton({ option, selected, onClick }) {
  const hasSwatch = Boolean(option.swatchColor)

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cx(
        'group/opt flex w-full items-center gap-3 rounded-full border px-3 py-2.5 text-left transition duration-300',
        selected
          ? 'border-walnut bg-walnut text-ivory shadow-[0_8px_22px_rgba(136,116,92,0.28)]'
          : 'border-line bg-ivory/80 text-charcoal hover:border-walnut/50 hover:bg-beige',
      )}
    >
      <span
        className={cx(
          'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border',
          selected ? 'border-ivory/35' : 'border-line',
        )}
        style={
          hasSwatch
            ? { backgroundColor: option.swatchColor }
            : undefined
        }
        aria-hidden="true"
      >
        {!hasSwatch ? (
          <span
            className={cx(
              'h-2.5 w-2.5 rounded-full',
              selected ? 'bg-ivory' : 'bg-walnut/50',
            )}
          />
        ) : null}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium leading-snug">{option.label}</span>
        {option.materialType ? (
          <span
            className={cx(
              'mt-0.5 block text-[0.65rem] uppercase tracking-[0.14em]',
              selected ? 'text-ivory/70' : 'text-muted',
            )}
          >
            {option.materialType}
          </span>
        ) : null}
      </span>
    </button>
  )
}

function FinishChips({ options, selectedKey, onSelect, groupKey }) {
  const finishes = [
    ...new Set(options.map((option) => option.finish).filter(Boolean)),
  ]
  if (!finishes.length) return null

  const selectedOption = options.find((option) => option.key === selectedKey)
  const activeFinish = selectedOption?.finish || ''

  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {finishes.map((finish) => {
        const match = options.find((option) => option.finish === finish)
        const isActive = activeFinish === finish
        return (
          <button
            key={`${groupKey}-finish-${finish}`}
            type="button"
            onClick={() => match && onSelect(groupKey, match.key)}
            className={cx(
              'chip min-h-9 px-3.5 text-[0.62rem] uppercase tracking-[0.16em]',
              isActive ? 'chip-pink-active' : 'chip-pink',
            )}
          >
            {finish}
          </button>
        )
      })}
    </div>
  )
}

/**
 * Grouped option controls for the design customizer.
 */
export default function OptionPanel({
  optionGroups = [],
  selections = {},
  onSelect,
  className,
}) {
  if (!optionGroups.length) {
    return (
      <div className={cx('rounded-sm border border-line bg-ivory/60 p-5', className)}>
        <p className="text-sm text-muted">No customizable options for this design yet.</p>
      </div>
    )
  }

  return (
    <div className={cx('flex flex-col gap-8', className)}>
      {optionGroups.map((group) => {
        const selectedKey = selections[group.key] || group.defaultOptionKey
        return (
          <section key={group.key} aria-labelledby={`customizer-group-${group.key}`}>
            <div className="flex items-baseline justify-between gap-3">
              <h3
                id={`customizer-group-${group.key}`}
                className="font-serif text-xl tracking-tight text-charcoal sm:text-2xl"
              >
                {group.label}
              </h3>
              {group.type ? (
                <span className="shrink-0 text-[0.62rem] uppercase tracking-[0.18em] text-muted">
                  {group.type}
                </span>
              ) : null}
            </div>

            <FinishChips
              options={group.options || []}
              selectedKey={selectedKey}
              onSelect={onSelect}
              groupKey={group.key}
            />

            <div className="mt-4 grid gap-2.5 sm:grid-cols-1">
              {(group.options || []).map((option) => (
                <SwatchButton
                  key={option.key}
                  option={option}
                  selected={selectedKey === option.key}
                  onClick={() => onSelect(group.key, option.key)}
                />
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
