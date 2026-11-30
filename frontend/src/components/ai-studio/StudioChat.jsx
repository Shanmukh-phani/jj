import { useEffect, useRef, useState } from 'react'
import { Send } from 'lucide-react'
import { PrimaryButton } from '../admin/ui/Toolbar.jsx'
import { cx } from '../../utils/cx.js'

export default function StudioChat({
  messages = [],
  suggestedChips = [],
  onSend,
  disabled = false,
  placeholder = 'Tell us what you want to change in this design...',
}) {
  const [draft, setDraft] = useState('')
  const listRef = useRef(null)

  useEffect(() => {
    const el = listRef.current
    if (!el) return
    el.scrollTop = el.scrollHeight
  }, [messages])

  const submit = (text) => {
    const value = String(text || '').trim()
    if (!value || disabled) return
    onSend?.(value)
    setDraft('')
  }

  return (
    <div className="flex h-full min-h-[14rem] flex-col border border-line bg-white">
      <div className="border-b border-line px-4 py-2.5">
        <p className="text-sm font-medium text-charcoal">Design chat</p>
        <p className="text-[0.7rem] text-muted">Describe finish, colour, or shutter changes.</p>
      </div>

      <div ref={listRef} className="flex-1 space-y-2.5 overflow-y-auto px-4 py-3">
        {!messages.length ? (
          <p className="text-sm text-muted">Start a session, then ask for refinements here.</p>
        ) : (
          messages.map((msg, index) => (
            <div
              key={`${msg.role}-${index}-${msg.content?.slice?.(0, 12) || index}`}
              className={cx(
                'max-w-[92%] px-3 py-2 text-sm',
                msg.role === 'user'
                  ? 'ml-auto bg-charcoal text-ivory'
                  : 'mr-auto border border-line bg-sand/40 text-charcoal',
              )}
            >
              {msg.content}
            </div>
          ))
        )}
      </div>

      {suggestedChips.length ? (
        <div className="flex flex-wrap gap-1.5 border-t border-line px-3 py-2">
          {suggestedChips.map((chip) => (
            <button
              key={chip.id || chip.label}
              type="button"
              disabled={disabled}
              onClick={() => submit(chip.prompt || chip.label)}
              className="border border-line bg-ivory px-2 py-1 text-[0.65rem] text-charcoal transition hover:border-walnut disabled:opacity-50"
            >
              {chip.label}
            </button>
          ))}
        </div>
      ) : null}

      <form
        className="flex gap-2 border-t border-line p-3"
        onSubmit={(event) => {
          event.preventDefault()
          submit(draft)
        }}
      >
        <input
          type="text"
          value={draft}
          disabled={disabled}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={placeholder}
          className="min-h-11 flex-1 border border-line bg-white px-3 text-sm text-charcoal outline-none focus:border-charcoal disabled:opacity-60"
        />
        <PrimaryButton type="submit" disabled={disabled || !draft.trim()} className="shrink-0 px-3">
          <Send className="size-4" aria-hidden />
          <span className="sr-only sm:not-sr-only">Send</span>
        </PrimaryButton>
      </form>
    </div>
  )
}
