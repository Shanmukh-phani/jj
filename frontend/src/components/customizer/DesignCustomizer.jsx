import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  Download,
  MessageCircle,
  RotateCcw,
  Save,
  SplitSquareHorizontal,
  Undo2,
  X,
} from 'lucide-react'
import LayerCanvas from './LayerCanvas.jsx'
import OptionPanel from './OptionPanel.jsx'
import Button from '../common/Button.jsx'
import { buildWhatsAppHref } from '../../constants/cmsOptions.js'
import { getCollectionMeta } from '../../constants/designCollections.js'
import { useSiteContent } from '../../context/SiteContentContext.jsx'
import useCustomizerState from '../../hooks/useCustomizerState.js'
import { studioDetails } from '../../data/siteContent.js'
import { saveAndDownloadDesignPreview } from '../../services/previewService.js'
import {
  buildCustomizerPngDataUrl,
  downloadCustomizerPng,
} from '../../utils/customizerDownload.js'
import { cx } from '../../utils/cx.js'

const EASE = [0.22, 1, 0.36, 1]
const STORAGE_PREFIX = 'jnj-customizer:'

function storageKey(slug) {
  return `${STORAGE_PREFIX}${slug || 'draft'}`
}

function loadSavedSelections(slug) {
  if (typeof window === 'undefined' || !slug) return null
  try {
    const raw = window.localStorage.getItem(storageKey(slug))
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed?.selections && typeof parsed.selections === 'object'
      ? parsed.selections
      : null
  } catch {
    return null
  }
}

function formatEnquiryMessage(brandName, design, summary) {
  const lines = summary.map((item) => {
    const bits = [item.option]
    if (item.finish) bits.push(item.finish)
    if (item.materialType) bits.push(item.materialType)
    return `• ${item.group}: ${bits.join(' · ')}`
  })
  return [
    `Hello ${brandName || 'J&J Interiors'},`,
    `I customized “${design?.title || 'a design'}” and would like to enquire.`,
    '',
    'My selections:',
    ...lines,
    '',
    design?.slug ? `Design: ${design.slug}` : '',
  ]
    .filter(Boolean)
    .join('\n')
}

/**
 * Full-screen interactive design customizer overlay.
 */
export default function DesignCustomizer({ design, open, onClose }) {
  const reduceMotion = useReducedMotion()
  const { settings, brandName } = useSiteContent()
  const customizer = design?.customizer
  const collection = design ? getCollectionMeta(design.collection) : null
  const [saveFlash, setSaveFlash] = useState(false)
  const [downloading, setDownloading] = useState(false)

  const savedOnOpen = useMemo(
    () => (design?.slug ? loadSavedSelections(design.slug) : null),
    [design?.slug],
  )

  const state = useCustomizerState(customizer, {
    initialSelections: savedOnOpen || undefined,
  })

  const { hydrate } = state
  const openedSlugRef = useRef(null)

  // Load localStorage picks when the overlay opens for a given design
  useEffect(() => {
    if (!open || !design?.slug) return
    if (openedSlugRef.current === design.slug) return
    openedSlugRef.current = design.slug
    const saved = loadSavedSelections(design.slug)
    if (saved) hydrate(saved)
  }, [open, design?.slug, hydrate])

  useEffect(() => {
    if (!open) openedSlugRef.current = null
  }, [open])

  useEffect(() => {
    if (!open) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  const phone = settings?.whatsappNumber || studioDetails.whatsappNumber
  const whatsappHref = buildWhatsAppHref(
    phone,
    formatEnquiryMessage(brandName, design, state.selectedSummary),
  )

  const originalSrc =
    customizer?.baseImage?.src || design?.coverImage?.src || ''
  const originalAlt =
    customizer?.baseImage?.alt || design?.coverImage?.alt || design?.title || ''

  const handleSave = useCallback(() => {
    if (!design?.slug || typeof window === 'undefined') return
    try {
      window.localStorage.setItem(
        storageKey(design.slug),
        JSON.stringify({
          selections: state.selections,
          savedAt: new Date().toISOString(),
        }),
      )
      setSaveFlash(true)
      window.setTimeout(() => setSaveFlash(false), 1800)
    } catch {
      // ignore quota / private mode
    }
  }, [design?.slug, state.selections])

  const handleDownload = useCallback(async () => {
    if (downloading) return
    setDownloading(true)
    try {
      const safeName = (design?.slug || design?.title || 'design')
        .toString()
        .replace(/[^\w.-]+/g, '-')
        .toLowerCase()
      const payload = {
        canvasWidth: customizer?.canvasWidth || 1200,
        canvasHeight: customizer?.canvasHeight || 1500,
        layers: state.activeLayers,
        sceneSrc: state.previewMode === 'scene' ? state.mainPreviewSrc : '',
        fallbackSrc: state.mainPreviewSrc || originalSrc,
        filename: `jnj-${safeName}-custom.png`,
      }

      let dataUrl = ''
      try {
        dataUrl = await buildCustomizerPngDataUrl(payload)
      } catch {
        dataUrl = ''
      }

      // Persist preview on the server, then download the stored file.
      if (dataUrl) {
        try {
          await saveAndDownloadDesignPreview({
            imageBase64: dataUrl,
            mime: 'image/png',
            designSlug: design?.slug || '',
            designTitle: design?.title || '',
            selections: state.selections,
            summary: state.selectedSummary,
          })
          return
        } catch {
          // Fall through to local download if storage fails.
        }
      }

      await downloadCustomizerPng(payload)
    } finally {
      setDownloading(false)
    }
  }, [
    downloading,
    design?.slug,
    design?.title,
    customizer?.canvasWidth,
    customizer?.canvasHeight,
    state.activeLayers,
    state.previewMode,
    state.mainPreviewSrc,
    state.selections,
    state.selectedSummary,
    originalSrc,
  ])

  if (typeof document === 'undefined') return null
  if (!design || !customizer?.enabled) return null

  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[80] flex flex-col bg-ivory"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.3, ease: EASE }}
          role="dialog"
          aria-modal="true"
          aria-label={`Customize ${design.title}`}
        >
          <motion.div
            className="flex min-h-0 flex-1 flex-col"
            initial={reduceMotion ? false : { y: 18, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduceMotion ? undefined : { y: 12, opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            {/* Header */}
            <header className="flex shrink-0 items-start justify-between gap-4 border-b border-line bg-ivory/95 px-4 py-4 backdrop-blur-sm sm:px-6 sm:py-5 lg:px-8">
              <div className="min-w-0">
                <p className="eyebrow-glow text-[0.65rem] font-medium uppercase tracking-[0.28em]">
                  {collection?.shortLabel || 'Customize'}
                </p>
                <h2 className="mt-1.5 font-serif text-2xl tracking-tight text-charcoal sm:text-3xl">
                  {design.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line text-charcoal transition hover:border-walnut hover:bg-beige"
                aria-label="Close customizer"
              >
                <X className="h-5 w-5" />
              </button>
            </header>

            {/* Toolbar */}
            <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-line bg-beige/40 px-4 py-3 sm:gap-2.5 sm:px-6 lg:px-8">
              <ToolbarButton
                onClick={state.undo}
                disabled={!state.canUndo}
                label="Undo"
                icon={<Undo2 className="h-4 w-4" aria-hidden="true" />}
              />
              <ToolbarButton
                onClick={state.reset}
                disabled={!state.isDirty}
                label="Reset"
                icon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
              />
              <ToolbarButton
                onClick={state.toggleCompare}
                active={state.compareMode}
                label="Compare"
                icon={<SplitSquareHorizontal className="h-4 w-4" aria-hidden="true" />}
              />
              <ToolbarButton
                onClick={handleDownload}
                disabled={downloading}
                label={downloading ? 'Saving…' : 'Download'}
                icon={<Download className="h-4 w-4" aria-hidden="true" />}
              />
              <ToolbarButton
                onClick={handleSave}
                label={saveFlash ? 'Saved' : 'Save'}
                icon={<Save className="h-4 w-4" aria-hidden="true" />}
                active={saveFlash}
              />
              <div className="ml-auto hidden sm:block">
                <Button href={whatsappHref} size="md" className="!min-h-10 !px-5 !text-[0.78rem]">
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Enquire
                </Button>
              </div>
            </div>

            {/* Body: preview + panel */}
            <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,0.6fr)_minmax(0,0.4fr)]">
              <div className="flex items-center justify-center bg-[#23201a] p-4 sm:p-6 lg:p-8">
                <div className="w-full max-w-xl lg:max-w-none">
                  <LayerCanvas
                    canvasWidth={customizer.canvasWidth}
                    canvasHeight={customizer.canvasHeight}
                    layers={state.activeLayers}
                    previewMode={state.previewMode}
                    mainPreviewSrc={state.mainPreviewSrc}
                    mainPreviewAlt={state.mainPreview.alt}
                    compareMode={state.compareMode}
                    originalSrc={originalSrc}
                    originalAlt={originalAlt}
                  />
                  {state.selectedSummary.length ? (
                    <ul className="mt-4 flex flex-wrap gap-2 lg:hidden">
                      {state.selectedSummary.map((item) => (
                        <li
                          key={item.groupKey}
                          className="inline-flex items-center gap-2 rounded-full border border-ivory/15 bg-ivory/10 px-3 py-1.5 text-[0.65rem] uppercase tracking-[0.14em] text-ivory/85"
                        >
                          {item.swatchColor ? (
                            <span
                              className="h-2.5 w-2.5 rounded-full border border-ivory/30"
                              style={{ backgroundColor: item.swatchColor }}
                              aria-hidden="true"
                            />
                          ) : null}
                          {item.option}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </div>

              <div className="flex min-h-0 flex-col border-t border-line bg-ivory lg:border-l lg:border-t-0">
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-6 sm:px-6 sm:py-8 lg:px-7">
                  <OptionPanel
                    optionGroups={customizer.optionGroups}
                    selections={state.selections}
                    onSelect={state.select}
                  />

                  {state.selectedSummary.length ? (
                    <div className="mt-10 hidden border-t border-line pt-6 lg:block">
                      <p className="text-[0.65rem] uppercase tracking-[0.2em] text-muted">
                        Your selection
                      </p>
                      <ul className="mt-3 space-y-2">
                        {state.selectedSummary.map((item) => (
                          <li
                            key={item.groupKey}
                            className="flex items-center justify-between gap-3 text-sm text-charcoal"
                          >
                            <span className="text-muted">{item.group}</span>
                            <span className="inline-flex items-center gap-2 text-right font-medium">
                              {item.swatchColor ? (
                                <span
                                  className="h-3 w-3 rounded-full border border-line"
                                  style={{ backgroundColor: item.swatchColor }}
                                  aria-hidden="true"
                                />
                              ) : null}
                              {item.option}
                              {item.finish ? (
                                <span className="font-normal text-muted">· {item.finish}</span>
                              ) : null}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>

                <div className="shrink-0 border-t border-line bg-beige/50 p-4 sm:p-5 lg:hidden">
                  <Button href={whatsappHref} size="lg" className="w-full">
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Enquire on WhatsApp
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  )
}

function ToolbarButton({ onClick, disabled, label, icon, active }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cx(
        'inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 text-[0.65rem] uppercase tracking-[0.16em] transition sm:px-4',
        active
          ? 'border-walnut bg-walnut text-ivory'
          : 'border-line bg-ivory text-charcoal hover:border-walnut/50 hover:bg-beige',
        disabled && 'cursor-not-allowed opacity-40 hover:border-line hover:bg-ivory',
      )}
    >
      {icon}
      <span>{label}</span>
    </button>
  )
}
