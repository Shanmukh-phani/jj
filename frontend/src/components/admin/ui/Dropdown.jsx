import { useEffect, useId, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { cx } from '../../../utils/cx.js'

export default function Dropdown({ label = 'Actions', items = [], align = 'right' }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const menuId = useId()

  useEffect(() => {
    const onPointerDown = (event) => {
      if (!ref.current?.contains(event.target)) setOpen(false)
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  return (
    <div className="relative inline-flex" ref={ref}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((current) => !current)}
        className="inline-flex min-h-9 items-center gap-1.5 border border-line bg-white px-3 text-xs uppercase tracking-[0.12em] text-charcoal transition hover:border-charcoal"
      >
        {label}
        <ChevronDown className="size-3.5" aria-hidden />
      </button>

      {open ? (
        <div
          id={menuId}
          role="menu"
          className={cx(
            'absolute top-full z-20 mt-1 min-w-[10rem] border border-line bg-white py-1 shadow-[0_12px_40px_rgba(26,24,20,0.08)]',
            align === 'right' ? 'right-0' : 'left-0',
          )}
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              onClick={() => {
                setOpen(false)
                item.onClick?.()
              }}
              className={cx(
                'block w-full px-3 py-2 text-left text-sm transition hover:bg-ivory',
                item.tone === 'danger' ? 'text-red-900' : 'text-charcoal',
                item.disabled && 'cursor-not-allowed opacity-50',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
