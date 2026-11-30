import { useCallback, useEffect, useRef, useState } from 'react'
import { cx } from '../../utils/cx.js'

export default function BeforeAfterSlider({
  beforeSrc,
  afterSrc,
  beforeLabel = 'Original',
  afterLabel = 'AI design',
  className,
}) {
  const containerRef = useRef(null)
  const [position, setPosition] = useState(50)
  const [width, setWidth] = useState(0)
  const draggingRef = useRef(false)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return undefined
    const measure = () => setWidth(el.clientWidth)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [beforeSrc, afterSrc])

  const updateFromClientX = useCallback((clientX) => {
    const el = containerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const next = ((clientX - rect.left) / rect.width) * 100
    setPosition(Math.min(100, Math.max(0, next)))
  }, [])

  useEffect(() => {
    const onMove = (event) => {
      if (!draggingRef.current) return
      updateFromClientX(event.clientX)
    }
    const onUp = () => {
      draggingRef.current = false
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
  }, [updateFromClientX])

  if (!beforeSrc || !afterSrc) {
    return (
      <div className="flex min-h-[18rem] items-center justify-center border border-dashed border-line bg-sand/30 text-sm text-muted">
        Both images are required to compare.
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className={cx(
        'relative aspect-square w-full touch-none overflow-hidden border border-line bg-[#F8F6F1] select-none',
        className,
      )}
      onPointerDown={(event) => {
        draggingRef.current = true
        event.currentTarget.setPointerCapture?.(event.pointerId)
        updateFromClientX(event.clientX)
      }}
    >
      <img
        src={afterSrc}
        alt={afterLabel}
        className="absolute inset-0 h-full w-full object-cover"
        draggable={false}
      />
      <div className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${position}%` }}>
        <img
          src={beforeSrc}
          alt={beforeLabel}
          className="absolute inset-y-0 left-0 h-full max-w-none object-cover"
          style={{ width: width || '100%' }}
          draggable={false}
        />
      </div>

      <div
        className="absolute inset-y-0 z-10 w-0.5 bg-charcoal shadow-[0_0_0_1px_rgba(248,246,241,0.8)]"
        style={{ left: `${position}%` }}
      >
        <button
          type="button"
          aria-label="Drag to compare"
          className="absolute top-1/2 left-1/2 flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center border border-charcoal bg-ivory text-charcoal shadow"
        >
          <span className="text-[0.65rem] tracking-widest">‖</span>
        </button>
      </div>

      <span className="absolute top-3 left-3 z-10 bg-charcoal/80 px-2 py-1 text-[0.65rem] uppercase tracking-[0.16em] text-ivory">
        {beforeLabel}
      </span>
      <span className="absolute top-3 right-3 z-10 bg-charcoal/80 px-2 py-1 text-[0.65rem] uppercase tracking-[0.16em] text-ivory">
        {afterLabel}
      </span>
    </div>
  )
}
