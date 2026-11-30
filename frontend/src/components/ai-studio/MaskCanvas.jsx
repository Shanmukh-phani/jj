import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { Eraser, Maximize2, Paintbrush, Trash2, ZoomIn, ZoomOut } from 'lucide-react'
import { cx } from '../../utils/cx.js'
import { SecondaryButton } from '../admin/ui/Toolbar.jsx'

/**
 * Brush paints a walnut UX overlay. exportMaskPng() returns OpenAI-style mask:
 * painted areas → transparent (alpha 0, editable); unpainted → opaque white.
 */
const MaskCanvas = forwardRef(function MaskCanvas(
  { imageSrc, enabled = true, onMaskChange },
  ref,
) {
  const containerRef = useRef(null)
  const displayRef = useRef(null)
  const paintRef = useRef(null)
  const imageRef = useRef(null)
  const drawingRef = useRef(false)
  const lastPointRef = useRef(null)
  const [tool, setTool] = useState('brush')
  const [brushSize, setBrushSize] = useState(36)
  const [zoom, setZoom] = useState(1)
  const [naturalSize, setNaturalSize] = useState({ w: 0, h: 0 })
  const toolRef = useRef(tool)
  const brushSizeRef = useRef(brushSize)

  useEffect(() => {
    toolRef.current = tool
  }, [tool])

  useEffect(() => {
    brushSizeRef.current = brushSize
  }, [brushSize])

  const emitMask = useCallback(() => {
    const dataUrl = exportMaskFromPaint(paintRef.current)
    onMaskChange?.(dataUrl)
  }, [onMaskChange])

  const redrawDisplay = useCallback(() => {
    const display = displayRef.current
    const paint = paintRef.current
    const img = imageRef.current
    if (!display || !paint || !img?.complete) return
    const ctx = display.getContext('2d')
    if (!ctx) return
    display.width = paint.width
    display.height = paint.height
    ctx.clearRect(0, 0, display.width, display.height)
    ctx.drawImage(img, 0, 0, display.width, display.height)
    ctx.save()
    ctx.globalAlpha = 0.45
    ctx.drawImage(paint, 0, 0)
    ctx.restore()
  }, [])

  const fitZoom = useCallback(() => {
    const container = containerRef.current
    if (!container || !naturalSize.w) {
      setZoom(1)
      return
    }
    const pad = 16
    const availW = Math.max(container.clientWidth - pad, 120)
    const availH = Math.max(container.clientHeight - pad, 120)
    const next = Math.min(availW / naturalSize.w, availH / naturalSize.h, 1)
    setZoom(Number.isFinite(next) && next > 0 ? next : 1)
  }, [naturalSize.h, naturalSize.w])

  useEffect(() => {
    if (!imageSrc) {
      setNaturalSize({ w: 0, h: 0 })
      return undefined
    }

    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      imageRef.current = img
      const w = img.naturalWidth || img.width
      const h = img.naturalHeight || img.height
      setNaturalSize({ w, h })

      const paint = document.createElement('canvas')
      paint.width = w
      paint.height = h
      paintRef.current = paint
      const pctx = paint.getContext('2d')
      pctx.clearRect(0, 0, w, h)

      const display = displayRef.current
      if (display) {
        display.width = w
        display.height = h
      }
      redrawDisplay()
      emitMask()
    }
    img.onerror = () => {
      imageRef.current = null
    }
    img.src = imageSrc
    return () => {
      img.onload = null
      img.onerror = null
    }
  }, [emitMask, imageSrc, redrawDisplay])

  useEffect(() => {
    fitZoom()
  }, [fitZoom, naturalSize])

  const paintAt = useCallback(
    (clientX, clientY) => {
      const canvas = displayRef.current
      const paint = paintRef.current
      if (!canvas || !paint || !enabled) return
      const rect = canvas.getBoundingClientRect()
      const x = ((clientX - rect.left) / rect.width) * paint.width
      const y = ((clientY - rect.top) / rect.height) * paint.height
      const ctx = paint.getContext('2d')
      if (!ctx) return

      const size = brushSizeRef.current
      const last = lastPointRef.current
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.lineWidth = size

      if (toolRef.current === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out'
        ctx.strokeStyle = 'rgba(0,0,0,1)'
      } else {
        ctx.globalCompositeOperation = 'source-over'
        ctx.strokeStyle = 'rgba(136, 116, 92, 1)'
      }

      ctx.beginPath()
      if (last) {
        ctx.moveTo(last.x, last.y)
        ctx.lineTo(x, y)
      } else {
        ctx.moveTo(x, y)
        ctx.lineTo(x + 0.01, y)
      }
      ctx.stroke()
      lastPointRef.current = { x, y }
      redrawDisplay()
    },
    [enabled, redrawDisplay],
  )

  const endStroke = useCallback(() => {
    if (!drawingRef.current) return
    drawingRef.current = false
    lastPointRef.current = null
    emitMask()
  }, [emitMask])

  useEffect(() => {
    const onUp = () => endStroke()
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [endStroke])

  const clearMask = useCallback(() => {
    const paint = paintRef.current
    if (!paint) return
    const ctx = paint.getContext('2d')
    ctx.clearRect(0, 0, paint.width, paint.height)
    redrawDisplay()
    emitMask()
  }, [emitMask, redrawDisplay])

  const exportMaskPng = useCallback(() => exportMaskFromPaint(paintRef.current), [])

  useImperativeHandle(
    ref,
    () => ({
      exportMaskPng,
      clearMask,
      hasPaint() {
        const paint = paintRef.current
        if (!paint) return false
        const ctx = paint.getContext('2d')
        const data = ctx.getImageData(0, 0, paint.width, paint.height).data
        for (let i = 3; i < data.length; i += 4) {
          if (data[i] > 8) return true
        }
        return false
      },
    }),
    [clearMask, exportMaskPng],
  )

  if (!imageSrc) {
    return (
      <div className="flex min-h-[14rem] items-center justify-center border border-dashed border-line bg-sand/30 px-4 text-center text-sm text-muted">
        Upload a photo to enable mask painting.
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <SecondaryButton
          type="button"
          className={cx('min-h-9 px-3 text-xs', tool === 'brush' && 'border-charcoal bg-sand')}
          onClick={() => setTool('brush')}
          disabled={!enabled}
        >
          <Paintbrush className="size-3.5" aria-hidden />
          Brush
        </SecondaryButton>
        <SecondaryButton
          type="button"
          className={cx('min-h-9 px-3 text-xs', tool === 'eraser' && 'border-charcoal bg-sand')}
          onClick={() => setTool('eraser')}
          disabled={!enabled}
        >
          <Eraser className="size-3.5" aria-hidden />
          Eraser
        </SecondaryButton>
        <SecondaryButton type="button" className="min-h-9 px-3 text-xs" onClick={clearMask} disabled={!enabled}>
          <Trash2 className="size-3.5" aria-hidden />
          Clear
        </SecondaryButton>
        <label className="ml-auto flex items-center gap-2 text-xs text-muted">
          Size
          <input
            type="range"
            min={8}
            max={96}
            value={brushSize}
            onChange={(event) => setBrushSize(Number(event.target.value))}
            disabled={!enabled}
            className="w-24 accent-walnut"
          />
        </label>
        <SecondaryButton
          type="button"
          className="min-h-9 px-2.5 text-xs"
          onClick={() => setZoom((z) => Math.min(z * 1.2, 4))}
        >
          <ZoomIn className="size-3.5" aria-hidden />
        </SecondaryButton>
        <SecondaryButton
          type="button"
          className="min-h-9 px-2.5 text-xs"
          onClick={() => setZoom((z) => Math.max(z / 1.2, 0.25))}
        >
          <ZoomOut className="size-3.5" aria-hidden />
        </SecondaryButton>
        <SecondaryButton type="button" className="min-h-9 px-2.5 text-xs" onClick={fitZoom}>
          <Maximize2 className="size-3.5" aria-hidden />
          Fit
        </SecondaryButton>
      </div>

      <div
        ref={containerRef}
        className={cx(
          'relative max-h-[28rem] overflow-auto border border-line bg-[#F8F6F1]',
          !enabled && 'pointer-events-none opacity-60',
        )}
      >
        <div
          className="mx-auto origin-top"
          style={{
            width: naturalSize.w ? naturalSize.w * zoom : '100%',
            height: naturalSize.h ? naturalSize.h * zoom : undefined,
          }}
        >
          <canvas
            ref={displayRef}
            className="block h-full w-full touch-none"
            style={{ cursor: enabled ? (tool === 'eraser' ? 'cell' : 'crosshair') : 'default' }}
            onPointerDown={(event) => {
              if (!enabled) return
              event.currentTarget.setPointerCapture(event.pointerId)
              drawingRef.current = true
              lastPointRef.current = null
              paintAt(event.clientX, event.clientY)
            }}
            onPointerMove={(event) => {
              if (!drawingRef.current) return
              paintAt(event.clientX, event.clientY)
            }}
          />
        </div>
      </div>
      <p className="text-[0.7rem] text-muted">
        Paint areas to edit (walnut overlay). Mask export uses transparent pixels for painted regions.
      </p>
    </div>
  )
})

function exportMaskFromPaint(paint) {
  if (!paint?.width) return ''
  const out = document.createElement('canvas')
  out.width = paint.width
  out.height = paint.height
  const ctx = out.getContext('2d')
  // Opaque white everywhere (preserve)
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(0, 0, out.width, out.height)

  const paintCtx = paint.getContext('2d')
  const src = paintCtx.getImageData(0, 0, paint.width, paint.height)
  const dst = ctx.getImageData(0, 0, out.width, out.height)

  for (let i = 0; i < src.data.length; i += 4) {
    const painted = src.data[i + 3] > 8
    if (painted) {
      // Transparent = editable (OpenAI mask convention)
      dst.data[i] = 0
      dst.data[i + 1] = 0
      dst.data[i + 2] = 0
      dst.data[i + 3] = 0
    } else {
      dst.data[i] = 255
      dst.data[i + 1] = 255
      dst.data[i + 2] = 255
      dst.data[i + 3] = 255
    }
  }
  ctx.putImageData(dst, 0, 0)
  return out.toDataURL('image/png')
}

export default MaskCanvas
