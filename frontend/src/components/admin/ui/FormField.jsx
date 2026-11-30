import { cx } from '../../../utils/cx.js'

export const adminInputClass =
  'w-full rounded-none border border-line bg-white px-3.5 py-2.5 text-sm text-charcoal outline-none transition placeholder:text-muted/70 focus:border-charcoal disabled:cursor-not-allowed disabled:bg-sand/40'

export function FormField({ id, label, error, hint, children, className }) {
  return (
    <div className={cx(className)}>
      {label ? (
        <label htmlFor={id} className="block text-[0.68rem] uppercase tracking-[0.18em] text-muted">
          {label}
        </label>
      ) : null}
      <div className={label ? 'mt-2' : undefined}>{children}</div>
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-sm text-red-800/80" role="alert">
          {error}
        </p>
      ) : null}
      {!error && hint ? <p className="mt-2 text-xs text-muted">{hint}</p> : null}
    </div>
  )
}

export function TextInput({ id, className, error, ...props }) {
  return (
    <input
      id={id}
      className={cx(adminInputClass, error && 'border-red-900/40', className)}
      aria-invalid={Boolean(error)}
      {...props}
    />
  )
}

export function TextArea({ id, className, error, rows = 4, ...props }) {
  return (
    <textarea
      id={id}
      rows={rows}
      className={cx(adminInputClass, 'resize-y', error && 'border-red-900/40', className)}
      aria-invalid={Boolean(error)}
      {...props}
    />
  )
}

export function SelectInput({ id, className, error, children, ...props }) {
  return (
    <select
      id={id}
      className={cx(adminInputClass, error && 'border-red-900/40', className)}
      aria-invalid={Boolean(error)}
      {...props}
    >
      {children}
    </select>
  )
}

export function CheckboxField({ id, label, checked, onChange, disabled, name }) {
  return (
    <label htmlFor={id} className="inline-flex cursor-pointer items-center gap-3 text-sm text-charcoal">
      <input
        id={id}
        name={name}
        type="checkbox"
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        className="size-4 rounded-none border-line accent-charcoal"
      />
      <span>{label}</span>
    </label>
  )
}
