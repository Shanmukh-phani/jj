export default function StateFrame({ icon, title, message, children, role }) {
  return (
    <div
      role={role}
      aria-live={role === 'status' ? 'polite' : undefined}
      className="flex flex-col items-center justify-center px-4 py-20 text-center sm:py-28"
    >
      {icon ? (
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-line bg-panel text-brass">
          {icon}
        </div>
      ) : null}
      {title ? <h2 className="font-serif text-2xl text-charcoal sm:text-3xl">{title}</h2> : null}
      {message ? (
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted sm:text-base">{message}</p>
      ) : null}
      {children ? <div className="mt-6">{children}</div> : null}
    </div>
  )
}
