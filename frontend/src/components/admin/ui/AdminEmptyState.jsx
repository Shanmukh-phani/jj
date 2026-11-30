import { Inbox } from 'lucide-react'

export default function AdminEmptyState({
  title = 'Nothing here yet',
  message = 'When you add content, it will appear in this list.',
  action = null,
  icon = null,
}) {
  return (
    <div className="flex flex-col items-center justify-center border border-dashed border-line bg-white px-6 py-14 text-center">
      <div className="flex size-11 items-center justify-center border border-line bg-ivory text-muted">
        {icon || <Inbox className="size-5" aria-hidden />}
      </div>
      <h3 className="mt-5 font-serif text-2xl text-charcoal">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">{message}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  )
}
