import { Search } from 'lucide-react'
import { FormField, SelectInput, TextInput, adminInputClass } from './FormField.jsx'
import { cx } from '../../../utils/cx.js'

export default function Toolbar({
  search,
  onSearchChange,
  searchPlaceholder = 'Search…',
  filters = [],
  actions = null,
}) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
      <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-end">
        <FormField id="admin-search" label="Search" className="min-w-0 flex-1 sm:max-w-sm">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <TextInput
              id="admin-search"
              value={search}
              onChange={(event) => onSearchChange?.(event.target.value)}
              placeholder={searchPlaceholder}
              className="pl-10"
            />
          </div>
        </FormField>

        {filters.map((filter) => (
          <FormField key={filter.id} id={filter.id} label={filter.label} className="sm:w-44">
            <SelectInput
              id={filter.id}
              value={filter.value}
              onChange={(event) => filter.onChange?.(event.target.value)}
            >
              {filter.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </SelectInput>
          </FormField>
        ))}
      </div>

      {actions ? <div className={cx('flex flex-wrap gap-3', adminInputClass && '')}>{actions}</div> : null}
    </div>
  )
}

export function PrimaryButton({ children, className, ...props }) {
  return (
    <button
      type="button"
      className={cx(
        'inline-flex min-h-11 items-center justify-center gap-2 border border-charcoal bg-charcoal px-4 text-sm tracking-[0.04em] text-ivory transition hover:border-walnut-deep hover:bg-walnut-deep disabled:cursor-not-allowed disabled:opacity-60',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}

export function SecondaryButton({ children, className, ...props }) {
  return (
    <button
      type="button"
      className={cx(
        'inline-flex min-h-11 items-center justify-center gap-2 border border-line bg-white px-4 text-sm text-charcoal transition hover:border-charcoal disabled:cursor-not-allowed disabled:opacity-60',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
