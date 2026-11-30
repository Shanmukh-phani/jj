export default function PageHeader({ eyebrow = 'Admin', title, description, actions = null }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-[0.68rem] uppercase tracking-[0.22em] text-muted">{eyebrow}</p>
        <h1 className="mt-2 font-serif text-3xl tracking-tight text-charcoal sm:text-4xl">{title}</h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
    </div>
  )
}
